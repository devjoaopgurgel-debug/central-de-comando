-- Seed intencionalmente vazio.
-- Adicione apenas dados determinísticos de desenvolvimento depois que a
-- primeira entidade de negócio for aprovada. Nunca inclua dados reais ou segredos.
-- Dados exclusivamente fictícios para desenvolvimento e homologação.
-- IDs, datas e códigos fixos tornam a carga repetível. O upsert impede duplicatas.
insert into public.stores (
  id,
  code,
  name,
  city,
  state,
  address,
  manager_name,
  unit_type,
  ownership_type,
  opening_date,
  employees_count,
  status,
  is_active,
  created_at,
  updated_at
)
values
  ('10000000-0000-4000-8000-000000000001', 'UND-01', 'Aldeota', 'Fortaleza', 'CE', 'Av. Santos Dumont, 2850 — Aldeota', 'Marina Queiroz', 'STREET', 'OWNED', '2017-03-15', 28, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000002', 'UND-02', 'Meireles', 'Fortaleza', 'CE', 'Rua Ana Bilhar, 1040 — Meireles', 'Carlos Nogueira', 'STREET', 'OWNED', '2018-06-11', 24, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000003', 'UND-03', 'Beira-Mar', 'Fortaleza', 'CE', 'Av. Beira Mar, 2210 — Meireles', 'Lívia Freitas', 'EXPRESS', 'OWNED', '2019-02-04', 16, 'ATTENTION', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000004', 'UND-04', 'Benfica', 'Fortaleza', 'CE', 'Av. da Universidade, 2475 — Benfica', 'André Sampaio', 'STREET', 'FRANCHISED', '2016-09-19', 22, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000005', 'UND-05', 'Cocó', 'Fortaleza', 'CE', 'Av. Eng. Santana Júnior, 880 — Cocó', 'Renata Vidal', 'STREET', 'OWNED', '2020-01-27', 25, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000006', 'UND-06', 'Messejana', 'Fortaleza', 'CE', 'Av. Frei Cirilo, 3920 — Messejana', 'Paulo Sérgio Lima', 'STREET', 'FRANCHISED', '2015-11-09', 30, 'CRITICAL', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000007', 'UND-07', 'Parangaba', 'Fortaleza', 'CE', 'Av. Germano Franck, 3100 — Parangaba', 'Aline Costa', 'MALL', 'OWNED', '2018-10-22', 34, 'ATTENTION', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000008', 'UND-08', 'Papicu', 'Fortaleza', 'CE', 'Rua Des. Lauro Nogueira, 1350 — Papicu', 'Eduardo Mota', 'MALL', 'OWNED', '2021-04-12', 31, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000009', 'UND-09', 'Maraponga', 'Fortaleza', 'CE', 'Av. Godofredo Maciel, 2750 — Maraponga', 'Camila Rocha', 'MALL', 'FRANCHISED', '2019-08-05', 27, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000010', 'UND-10', 'Washington Soares', 'Fortaleza', 'CE', 'Av. Washington Soares, 4150 — Edson Queiroz', 'Thiago Arruda', 'STREET', 'OWNED', '2022-03-21', 21, 'ATTENTION', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000011', 'UND-11', 'Centro', 'Fortaleza', 'CE', 'Rua Floriano Peixoto, 860 — Centro', 'Juliana Alves', 'EXPRESS', 'FRANCHISED', '2014-05-13', 18, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000012', 'UND-12', 'Jóquei Clube', 'Fortaleza', 'CE', 'Av. Lineu Machado, 1280 — Jóquei Clube', 'Bruno Farias', 'MALL', 'OWNED', '2020-10-26', 29, 'CRITICAL', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000013', 'UND-13', 'Eusébio', 'Eusébio', 'CE', 'Av. Eusébio de Queiroz, 1680 — Centro', 'Patrícia Monteiro', 'STREET', 'OWNED', '2021-07-19', 23, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000014', 'UND-14', 'Maracanaú', 'Maracanaú', 'CE', 'Av. Carlos Jereissati, 980 — Jereissati I', 'Rafael Tavares', 'MALL', 'FRANCHISED', '2017-12-04', 32, 'ATTENTION', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000015', 'UND-15', 'Caucaia', 'Caucaia', 'CE', 'Av. Edson da Mota Correia, 540 — Centro', 'Fernanda Melo', 'STREET', 'FRANCHISED', '2016-02-29', 20, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000016', 'UND-16', 'Aquiraz', 'Aquiraz', 'CE', 'Av. Virgílio Coelho, 720 — Centro', 'Gustavo Pires', 'EXPRESS', 'OWNED', '2023-01-16', 14, 'ACTIVE', true, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00'),
  ('10000000-0000-4000-8000-000000000017', 'UND-17', 'Itaitinga', 'Itaitinga', 'CE', 'Av. Cel. Virgílio Távora, 460 — Centro', 'Simone Barros', 'STREET', 'FRANCHISED', '2022-08-08', 19, 'INACTIVE', false, '2026-09-12 12:00:00+00', '2026-09-12 12:00:00+00')
on conflict (code) do update set
  name = excluded.name,
  city = excluded.city,
  state = excluded.state,
  address = excluded.address,
  manager_name = excluded.manager_name,
  unit_type = excluded.unit_type,
  ownership_type = excluded.ownership_type,
  opening_date = excluded.opening_date,
  employees_count = excluded.employees_count,
  status = excluded.status,
  is_active = excluded.is_active,
  created_at = excluded.created_at,
  updated_at = excluded.updated_at;
