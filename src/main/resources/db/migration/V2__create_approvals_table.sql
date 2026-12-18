create table approvals (
                           id uuid primary key,
                           type varchar(50) not null,
                           title varchar(200) not null,
                           description text not null,
                           status varchar(20) not null,
                           requested_by varchar(100) not null,
                           decision_reason text,
                           created_at timestamptz not null default now(),
                           decided_at timestamptz
);