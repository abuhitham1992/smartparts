create type public.app_role as enum ('master','viewer');
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text not null default '', email text not null, created_at timestamptz not null default now());
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create table public.user_roles (user_id uuid not null references auth.users(id) on delete cascade, role public.app_role not null, primary key(user_id,role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create function public.has_role(_user_id uuid,_role public.app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role); $$;
revoke execute on function public.has_role(uuid,public.app_role) from public,anon;
grant execute on function public.has_role(uuid,public.app_role) to authenticated,service_role;
create table public.access_requests (user_id uuid primary key references public.profiles(id) on delete cascade,status text not null default 'pending' check(status in ('pending','approved','rejected')),verified boolean not null default false,created_at timestamptz not null default now(),decided_at timestamptz,decided_by uuid references public.profiles(id));
create index access_requests_status_created_idx on public.access_requests(status,created_at desc,user_id);
create index access_requests_decided_by_idx on public.access_requests(decided_by);
grant select on public.access_requests to authenticated;
grant all on public.access_requests to service_role;
alter table public.access_requests enable row level security;
create policy profiles_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select public.has_role((select auth.uid()),'master')));
create policy profiles_edit_name on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy roles_read on public.user_roles for select to authenticated using(user_id=(select auth.uid()) or (select public.has_role((select auth.uid()),'master')));
create policy requests_read on public.access_requests for select to authenticated using(user_id=(select auth.uid()) or (select public.has_role((select auth.uid()),'master')));
create function public.can_view_inventory() returns boolean language sql stable security definer set search_path=public as $$ select public.has_role(auth.uid(),'master') or (public.has_role(auth.uid(),'viewer') and exists(select 1 from public.access_requests where user_id=auth.uid() and status='approved' and verified)); $$;
revoke execute on function public.can_view_inventory() from public,anon;
grant execute on function public.can_view_inventory() to authenticated,service_role;
create function public.handle_app_signup() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,display_name,email) values(new.id,left(coalesce(new.raw_user_meta_data->>'display_name',''),100),new.email);
 insert into public.access_requests(user_id,verified) values(new.id,new.email_confirmed_at is not null);
 if new.email_confirmed_at is not null and lower(new.email)='abu.hitham.1992@gmail.com' then
   insert into public.user_roles values(new.id,'master') on conflict do nothing;
   update public.access_requests set status='approved',decided_at=now() where user_id=new.id;
 end if;
 return new;
end; $$;
create trigger app_user_created after insert on auth.users for each row execute function public.handle_app_signup();
create function public.handle_app_verification() returns trigger language plpgsql security definer set search_path=public as $$
begin
 update public.access_requests set verified=true where user_id=new.id;
 if lower(new.email)='abu.hitham.1992@gmail.com' then
   insert into public.user_roles values(new.id,'master') on conflict do nothing;
   update public.access_requests set status='approved',decided_at=now() where user_id=new.id;
 end if;
 return new;
end; $$;
create trigger app_user_verified after update of email_confirmed_at on auth.users for each row when(old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function public.handle_app_verification();
revoke execute on function public.handle_app_signup(),public.handle_app_verification() from public,anon,authenticated;
create function public.decide_access(target uuid,decision text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not public.has_role(auth.uid(),'master') then raise exception 'Master access required'; end if;
 if decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
 if public.has_role(target,'master') then raise exception 'Master account is protected'; end if;
 perform 1 from public.access_requests where user_id=target and verified for update;
 if not found then raise exception 'Verified access request required'; end if;
 update public.access_requests set status=decision,decided_at=now(),decided_by=auth.uid() where user_id=target;
 if decision='approved' then insert into public.user_roles values(target,'viewer') on conflict do nothing;
 else delete from public.user_roles where user_id=target and role='viewer'; end if;
end; $$;
revoke execute on function public.decide_access(uuid,text) from public,anon;
grant execute on function public.decide_access(uuid,text) to authenticated;

create table public.parts (id text primary key,data jsonb not null,created_at timestamptz not null default now());
grant select,insert,update,delete on public.parts to authenticated;
grant all on public.parts to service_role;
alter table public.parts enable row level security;
create policy parts_read on public.parts for select to authenticated using((select public.can_view_inventory()));
create policy parts_insert on public.parts for insert to authenticated with check((select public.has_role((select auth.uid()),'master')));
create policy parts_update on public.parts for update to authenticated using((select public.has_role((select auth.uid()),'master'))) with check((select public.has_role((select auth.uid()),'master')));
create policy parts_delete on public.parts for delete to authenticated using((select public.has_role((select auth.uid()),'master')));
insert into public.parts(id,data) values('11','{"id": "11", "code": "SNS-PT100", "nameEn": "PT100 temperature sensor", "nameAr": "حساس حرارة PT100", "category": "Sensors", "manufacturer": "Endress+Hauser", "qty": 4, "minQty": 6, "location": "F-01-01", "tags": ["sensor", "temperature", "حساس"]}'::jsonb);
insert into public.parts(id,data) values('12','{"id": "12", "code": "SW-LIM-XCK", "nameEn": "Limit switch XCK", "nameAr": "مفتاح نهاية شوط XCK", "category": "Switches", "manufacturer": "Schneider", "qty": 30, "minQty": 8, "location": "F-02-01", "tags": ["switch", "مفتاح"]}'::jsonb);
insert into public.parts(id,data) values('13','{"id": "13", "code": "VLV-SOL-24", "nameEn": "Solenoid valve 24VDC", "nameAr": "صمام كهربائي 24 فولت", "category": "Valves", "manufacturer": "ASCO", "qty": 0, "minQty": 3, "location": "F-03-02", "tags": ["valve", "solenoid", "صمام"]}'::jsonb);
insert into public.parts(id,data) values('14','{"id": "14", "code": "MOD-DI-16", "nameEn": "Digital input module 16ch", "nameAr": "موديول إدخال رقمي 16 قناة", "category": "Modules", "manufacturer": "Siemens", "qty": 6, "minQty": 2, "location": "D-02-05", "tags": ["module", "plc", "موديول"]}'::jsonb);
insert into public.parts(id,data) values('1','{"id": "1", "code": "MCB-C63-3P", "nameEn": "MCB 3P 63A C-curve", "nameAr": "قاطع صغير 3 أقطاب 63 أمبير", "category": "Breakers", "manufacturer": "Schneider", "qty": 42, "minQty": 10, "location": "A-01-03", "tags": ["breaker", "63a", "400v", "motor", "قاطع"]}'::jsonb);
insert into public.parts(id,data) values('2','{"id": "2", "code": "MCCB-250-4P", "nameEn": "MCCB 4P 250A", "nameAr": "قاطع مقولب 4 أقطاب 250 أمبير", "category": "Breakers", "manufacturer": "ABB", "qty": 3, "minQty": 4, "location": "A-02-01", "tags": ["breaker", "250a", "feeder", "قاطع"]}'::jsonb);
insert into public.parts(id,data) values('3','{"id": "3", "code": "CT-LC1D32", "nameEn": "Contactor 32A 230V coil", "nameAr": "كونتاكتور 32 أمبير ملف 230 فولت", "category": "Contactors", "manufacturer": "Schneider", "qty": 18, "minQty": 6, "location": "B-01-02", "tags": ["contactor", "motor", "32a", "كونتاكتور"]}'::jsonb);
insert into public.parts(id,data) values('4','{"id": "4", "code": "OLR-LRD22", "nameEn": "Thermal overload relay 16–24A", "nameAr": "ريليه حماية حرارية 16–24 أمبير", "category": "Relays", "manufacturer": "Schneider", "qty": 0, "minQty": 5, "location": "B-02-04", "tags": ["relay", "overload", "motor", "ريليه"]}'::jsonb);
insert into public.parts(id,data) values('5','{"id": "5", "code": "CBL-4X16-CU", "nameEn": "Cable 4×16mm² Cu XLPE (m)", "nameAr": "كابل نحاس 4×16 مم² (متر)", "category": "Cables", "manufacturer": "Ducab", "qty": 850, "minQty": 200, "location": "Yard-C", "tags": ["cable", "copper", "16mm", "كابل"]}'::jsonb);
insert into public.parts(id,data) values('6','{"id": "6", "code": "VFD-ATV320-7K5", "nameEn": "VFD 7.5kW 400V", "nameAr": "مغير سرعة 7.5 كيلوواط 400 فولت", "category": "Drives", "manufacturer": "Schneider", "qty": 2, "minQty": 2, "location": "D-01-01", "tags": ["drive", "vfd", "400v", "motor", "انفرتر"]}'::jsonb);
insert into public.parts(id,data) values('7','{"id": "7", "code": "FUSE-NH00-100", "nameEn": "NH00 fuse link 100A gG", "nameAr": "فيوز NH00 100 أمبير", "category": "Fuses", "manufacturer": "Siemens", "qty": 64, "minQty": 20, "location": "A-03-02", "tags": ["fuse", "100a", "فيوز"]}'::jsonb);
insert into public.parts(id,data) values('8','{"id": "8", "code": "PLC-S7-1214C", "nameEn": "PLC S7-1200 CPU 1214C", "nameAr": "وحدة تحكم PLC S7-1200", "category": "Automation", "manufacturer": "Siemens", "qty": 1, "minQty": 2, "location": "D-02-03", "tags": ["plc", "automation", "تحكم"]}'::jsonb);
insert into public.parts(id,data) values('9','{"id": "9", "code": "LMP-LED-100W", "nameEn": "LED flood light 100W IP65", "nameAr": "كشاف LED 100 واط IP65", "category": "Lighting", "manufacturer": "Philips", "qty": 25, "minQty": 10, "location": "E-01-01", "tags": ["light", "led", "إنارة"]}'::jsonb);
insert into public.parts(id,data) values('10','{"id": "10", "code": "TRM-UK6N", "nameEn": "Terminal block 6mm²", "nameAr": "ترمينال 6 مم²", "category": "Accessories", "manufacturer": "Phoenix", "qty": 7, "minQty": 50, "location": "B-03-01", "tags": ["terminal", "ترمينال"]}'::jsonb);

create table public.indents (id text primary key,data jsonb not null,created_at timestamptz not null default now());
grant select,insert,update,delete on public.indents to authenticated;
grant all on public.indents to service_role;
alter table public.indents enable row level security;
create policy indents_read on public.indents for select to authenticated using((select public.can_view_inventory()));
create policy indents_insert on public.indents for insert to authenticated with check((select public.has_role((select auth.uid()),'master')));
create policy indents_update on public.indents for update to authenticated using((select public.has_role((select auth.uid()),'master'))) with check((select public.has_role((select auth.uid()),'master')));
create policy indents_delete on public.indents for delete to authenticated using((select public.has_role((select auth.uid()),'master')));
insert into public.indents(id,data) values('1','{"id": "1", "spNo": "SP-2026-0098", "indentNo": "IND-2026-0412", "prNo": "PR-10045871", "sapNo": "104000013", "description": "Solenoid valve 24VDC", "eta": "2027-01-15", "status": "inTransit"}'::jsonb);
insert into public.indents(id,data) values('2','{"id": "2", "spNo": "SP-2026-0095", "indentNo": "IND-2026-0411", "prNo": "PR-10045860", "sapNo": "104000004", "description": "Thermal overload relay LRD22", "eta": "2027-02-01", "status": "ordered"}'::jsonb);
insert into public.indents(id,data) values('3','{"id": "3", "spNo": "SP-2026-0091", "indentNo": "IND-2026-0405", "sapNo": "104000010", "description": "Terminal block 6mm²", "status": "pending"}'::jsonb);
insert into public.indents(id,data) values('4','{"id": "4", "spNo": "SP-2026-0087", "indentNo": "IND-2026-0398", "prNo": "PR-10045790", "sapNo": "104000001", "description": "MCB 3P 63A C-curve", "eta": "2026-12-02", "status": "delivered"}'::jsonb);
insert into public.indents(id,data) values('5','{"id": "5", "spNo": "SP-2026-0084", "prNo": "PR-10045781", "description": "VFD 15kW 400V", "eta": "2027-03-10", "status": "approved"}'::jsonb);

create table public.local_orders (id text primary key,data jsonb not null,created_at timestamptz not null default now());
grant select,insert,update,delete on public.local_orders to authenticated;
grant all on public.local_orders to service_role;
alter table public.local_orders enable row level security;
create policy local_orders_read on public.local_orders for select to authenticated using((select public.can_view_inventory()));
create policy local_orders_insert on public.local_orders for insert to authenticated with check((select public.has_role((select auth.uid()),'master')));
create policy local_orders_update on public.local_orders for update to authenticated using((select public.has_role((select auth.uid()),'master'))) with check((select public.has_role((select auth.uid()),'master')));
create policy local_orders_delete on public.local_orders for delete to authenticated using((select public.has_role((select auth.uid()),'master')));
insert into public.local_orders(id,data) values('1','{"id": "1", "prNo": "PR-10045871", "sapNo": "104000005", "description": "Cable 4×16mm² Cu", "deliveryDate": "2026-12-04"}'::jsonb);
insert into public.local_orders(id,data) values('2','{"id": "2", "prNo": "PR-10045860", "sapNo": "104000011", "description": "PT100 temperature sensor", "deliveryDate": "2026-12-01"}'::jsonb);
insert into public.local_orders(id,data) values('3','{"id": "3", "prNo": "PR-10045822", "sapNo": "104000012", "description": "Limit switch XCK"}'::jsonb);
insert into public.local_orders(id,data) values('4','{"id": "4", "prNo": "PR-10045810", "description": "Contactor 40A 230VAC coil", "deliveryDate": "2026-11-22"}'::jsonb);

create table public.stock_movements (id text primary key,data jsonb not null,created_at timestamptz not null default now());
grant select,insert,update,delete on public.stock_movements to authenticated;
grant all on public.stock_movements to service_role;
alter table public.stock_movements enable row level security;
create policy stock_movements_read on public.stock_movements for select to authenticated using((select public.can_view_inventory()));
create policy stock_movements_insert on public.stock_movements for insert to authenticated with check((select public.has_role((select auth.uid()),'master')));
create policy stock_movements_update on public.stock_movements for update to authenticated using((select public.has_role((select auth.uid()),'master'))) with check((select public.has_role((select auth.uid()),'master')));
create policy stock_movements_delete on public.stock_movements for delete to authenticated using((select public.has_role((select auth.uid()),'master')));
insert into public.stock_movements(id,data) values('m1','{"id": "m1", "type": "issue", "code": "MCB-C63-3P", "qty": 6, "at": "2026-12-06T07:20:00", "ref": "IND-2026-0412"}'::jsonb);
insert into public.stock_movements(id,data) values('m2','{"id": "m2", "type": "receipt", "code": "CBL-4X16-CU", "qty": 200, "at": "2026-12-05T15:05:00", "ref": "PR-10045860"}'::jsonb);
insert into public.stock_movements(id,data) values('m3','{"id": "m3", "type": "issue", "code": "SNS-PT100", "qty": 2, "at": "2026-12-05T11:40:00", "ref": "SP-2026-0098"}'::jsonb);
insert into public.stock_movements(id,data) values('m4','{"id": "m4", "type": "receipt", "code": "SW-LIM-XCK", "qty": 20, "at": "2026-12-04T13:15:00", "ref": "PR-10045822"}'::jsonb);
insert into public.stock_movements(id,data) values('m5','{"id": "m5", "type": "issue", "code": "FUSE-NH00-100", "qty": 12, "at": "2026-12-04T09:00:00", "ref": "IND-2026-0411", "read": true}'::jsonb);
insert into public.stock_movements(id,data) values('m6','{"id": "m6", "type": "stockIn", "code": "TB-6MM", "qty": 30, "at": "2026-12-03T10:30:00", "ref": "ADJ-2026-014", "read": true}'::jsonb);
insert into public.stock_movements(id,data) values('m7','{"id": "m7", "type": "stockOut", "code": "MCB-C63-3P", "qty": 1, "at": "2026-12-02T16:45:00", "ref": "ADJ-2026-013", "read": true}'::jsonb);

create table public.stock_notices (id text primary key,data jsonb not null,created_at timestamptz not null default now());
grant select,insert,update,delete on public.stock_notices to authenticated;
grant all on public.stock_notices to service_role;
alter table public.stock_notices enable row level security;
create policy stock_notices_read on public.stock_notices for select to authenticated using((select public.can_view_inventory()));
create policy stock_notices_insert on public.stock_notices for insert to authenticated with check((select public.has_role((select auth.uid()),'master')));
create policy stock_notices_update on public.stock_notices for update to authenticated using((select public.has_role((select auth.uid()),'master'))) with check((select public.has_role((select auth.uid()),'master')));
create policy stock_notices_delete on public.stock_notices for delete to authenticated using((select public.has_role((select auth.uid()),'master')));
insert into public.stock_notices(id,data) values('1','{"id": "1", "titleEn": "OLR-LRD22 is out of stock", "titleAr": "نفد مخزون OLR-LRD22", "time": "10m", "kind": "stock", "read": false}'::jsonb);
insert into public.stock_notices(id,data) values('2','{"id": "2", "titleEn": "IND-2026-0412 awaits your approval", "titleAr": "الطلب IND-2026-0412 بانتظار موافقتك", "time": "1h", "kind": "indent", "read": false}'::jsonb);
insert into public.stock_notices(id,data) values('3','{"id": "3", "titleEn": "SAP sync completed: 1,240 materials", "titleAr": "اكتملت مزامنة SAP: 1,240 مادة", "time": "3h", "kind": "sap", "read": false}'::jsonb);
insert into public.stock_notices(id,data) values('4','{"id": "4", "titleEn": "PR-10045822 delivered", "titleAr": "تم تسليم PR-10045822", "time": "1d", "kind": "order", "read": true}'::jsonb);
create function public.record_stock_movement(movement jsonb) returns void language plpgsql security invoker set search_path=public as $$
declare p public.parts%rowtype; amount numeric; delta numeric; new_qty numeric; move jsonb;
begin
 if not public.has_role(auth.uid(),'master') then raise exception 'Master access required'; end if;
 if movement->>'type' not in ('issue','receipt','stockIn','stockOut') then raise exception 'Invalid movement'; end if;
 amount:=(movement->>'qty')::numeric;
 if amount is null or amount<=0 or amount>1000000000 then raise exception 'Invalid quantity'; end if;
 select * into p from public.parts where data->>'code'=movement->>'code' order by id limit 1 for update;
 if not found then raise exception 'Unknown part'; end if;
 delta:=case when movement->>'type' in ('issue','stockOut') then -amount else amount end;
 new_qty:=(p.data->>'qty')::numeric+delta;
 if new_qty<0 then raise exception 'notEnoughStock'; end if;
 move:=jsonb_build_object('id',gen_random_uuid()::text,'type',movement->>'type','code',movement->>'code','qty',amount,'ref',left(coalesce(movement->>'ref','—'),300),'at',to_char(now() at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'read',false);
 update public.parts set data=jsonb_set(data,'{qty}',to_jsonb(new_qty)) where id=p.id;
 insert into public.stock_movements(id,data) values(move->>'id',move);
end; $$;
revoke execute on function public.record_stock_movement(jsonb) from public,anon;
grant execute on function public.record_stock_movement(jsonb) to authenticated;
