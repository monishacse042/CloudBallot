insert into public.elections(id,title,description,status,start_date,end_date) values
('11111111-1111-1111-1111-111111111111','Student Council 2027 (Demo)','Sample council election.','active','2027-01-10','2027-01-12'),
('22222222-2222-2222-2222-222222222222','Cultural Secretary (Demo)','Sample upcoming election.','upcoming','2027-02-15','2027-02-16'),
('33333333-3333-3333-3333-333333333333','Sports Captain (Demo)','Sample completed election.','completed','2026-09-01','2026-09-02');
insert into public.candidates(election_id,full_name,position,manifesto) values
('11111111-1111-1111-1111-111111111111','Asha R (sample)','President','Longer library hours.'),
('11111111-1111-1111-1111-111111111111','Karthik M (sample)','President','More placement workshops.'),
('33333333-3333-3333-3333-333333333333','Divya S (sample)','Captain','Weekly practice slots.'),
('33333333-3333-3333-3333-333333333333','Imran K (sample)','Captain','Better equipment.');
insert into public.departments(department_name,department_code) values ('Computer Science and Engineering','CSE'),('Information Technology','IT'),('Electronics and Communication','ECE');
