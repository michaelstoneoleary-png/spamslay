-- Seed initial broker list (high-impact, publicly opt-out-able brokers)
INSERT INTO brokers (name, category, submit_method, opt_out_url, is_fcra_covered, avg_completion_days, notes) VALUES
  ('Whitepages', 'people_search', 'http_form', 'https://www.whitepages.com/suppression-requests', FALSE, 7, 'Phone verification required'),
  ('Spokeo', 'people_search', 'http_form', 'https://www.spokeo.com/optout', FALSE, 3, 'Email link verification'),
  ('BeenVerified', 'people_search', 'http_form', 'https://www.beenverified.com/app/optout/search', FALSE, 14, 'Name search, then opt-out link'),
  ('Intelius', 'people_search', 'http_form', 'https://www.intelius.com/optout', FALSE, 7, NULL),
  ('Radaris', 'people_search', 'http_form', 'https://radaris.com/page/how-to-remove', FALSE, 7, NULL),
  ('MyLife', 'people_search', 'email', NULL, FALSE, 14, 'Email optout@mylife.com with full name and DOB'),
  ('PeopleFinders', 'people_search', 'http_form', 'https://www.peoplefinders.com/manage/remove', FALSE, 7, NULL),
  ('TruthFinder', 'people_search', 'http_form', 'https://www.truthfinder.com/opt-out/', FALSE, 14, NULL),
  ('Instant Checkmate', 'people_search', 'http_form', 'https://www.instantcheckmate.com/opt-out/', FALSE, 14, NULL),
  ('US Search', 'people_search', 'http_form', 'https://www.ussearch.com/consumer/raf/landing.do', FALSE, 7, NULL),
  ('People Search Now', 'people_search', 'http_form', NULL, FALSE, 30, NULL),
  ('PublicRecordsNow', 'people_search', 'http_form', NULL, FALSE, 14, NULL),
  ('Acxiom', 'marketing', 'http_form', 'https://www.acxiom.com/optout/', FALSE, 30, 'Multiple data categories to opt out of'),
  ('Epsilon', 'marketing', 'email', NULL, FALSE, 30, 'Email optout@epsilon.com'),
  ('Oracle Data Cloud (BlueKai)', 'data_agg', 'http_form', NULL, FALSE, 30, 'BlueKai registry opt-out'),
  ('Equifax (non-credit marketing)', 'credit_agg', 'http_form', 'https://www.equifax.com/personal/privacy/', TRUE, 30, 'FCRA covered; credit report data excluded from deletion'),
  ('Experian (non-credit marketing)', 'credit_agg', 'http_form', 'https://www.experian.com/privacy/opting_out.html', TRUE, 30, 'FCRA covered; credit report data excluded from deletion'),
  ('TransUnion (non-credit marketing)', 'credit_agg', 'http_form', 'https://www.transunion.com/optout', TRUE, 30, 'FCRA covered; credit report data excluded from deletion')
ON CONFLICT (name) DO NOTHING;
