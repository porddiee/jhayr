-- ====================================================================
-- PHILIPPINE SOCIAL MEDIA TREND PREDICTOR: INITIAL SEED DATA
-- Migration: 001_initial_seed.sql
-- ====================================================================

-- 1. Insert Philippine Topics
INSERT INTO public.topics (id, name, category, cluster_id, keywords) VALUES
('a0000000-0000-0000-0000-000000000001', 'P-Pop Global Wave (BINI & SB19 Concerts)', 'Entertainment & Culture', 0, ARRAY['bini', 'sb19', 'ppop', 'pantropiko', 'nationgirlgroup']),
('a0000000-0000-0000-0000-000000000002', 'TikTok Live Selling & ''Budol'' Finds', 'E-Commerce & Digital Retail', 1, ARRAY['budol', 'liveselling', 'tiktokfinds', 'shopeehaul', 'affiliate']),
('a0000000-0000-0000-0000-000000000003', 'Philippine Cashless Ecosystem (QRPh & Digital Banks)', 'Fintech & Economy', 2, ARRAY['gcash', 'maya', 'qrph', 'digitalbank', 'gotyme']),
('a0000000-0000-0000-0000-000000000004', 'AI Reskilling in PH BPO & IT-BPM Industry', 'Technology & Careers', 0, ARRAY['bpo', 'callcenter', 'generativeai', 'reskilling', 'techjobs']),
('a0000000-0000-0000-0000-000000000005', 'Siargao & Palawan Sustainable Travel Boom', 'Tourism & Lifestyle', 3, ARRAY['siargao', 'palawan', 'travelph', 'islandlife', 'ecotourism']),
('a0000000-0000-0000-0000-000000000006', 'Online Smishing & Deepfake Scam Alerts', 'Cybersecurity & Consumer Safety', 2, ARRAY['scamalert', 'smishing', 'phishing', 'modus', 'cybercrime']),
('a0000000-0000-0000-0000-000000000007', 'Specialty Cafe & Local Coffee Farming', 'Food & Beverage', 3, ARRAY['barako', 'sagadacoffee', 'cafeaesthetic', 'antipolo', 'supportlocal']),
('a0000000-0000-0000-0000-000000000008', 'Metro Commute & Rail Infrastructure Debates', 'Urban Living & Commute', 0, ARRAY['mrt', 'lrt', 'edsa', 'commuterph', 'manilasubway'])
ON CONFLICT (name) DO NOTHING;

-- 2. Insert Philippine Topic Metrics
INSERT INTO public.topic_metrics (topic_id, snapshot_date, post_volume, total_engagement, engagement_growth_pct, sentiment_score, popularity_score, trend_status) VALUES
('a0000000-0000-0000-0000-000000000001', CURRENT_DATE, 36400, 384000, 46.5, 0.88, 97.4, 'growing'),
('a0000000-0000-0000-0000-000000000002', CURRENT_DATE, 28900, 298000, 54.2, 0.74, 92.1, 'emerging'),
('a0000000-0000-0000-0000-000000000003', CURRENT_DATE, 24100, 194500, 18.2, 0.62, 84.6, 'stable'),
('a0000000-0000-0000-0000-000000000004', CURRENT_DATE, 19800, 162000, 38.6, 0.18, 81.3, 'emerging'),
('a0000000-0000-0000-0000-000000000005', CURRENT_DATE, 22400, 248000, 29.4, 0.81, 86.8, 'growing'),
('a0000000-0000-0000-0000-000000000006', CURRENT_DATE, 17200, 141000, 22.1, -0.68, 79.5, 'growing'),
('a0000000-0000-0000-0000-000000000007', CURRENT_DATE, 15600, 168000, 14.8, 0.72, 76.2, 'stable'),
('a0000000-0000-0000-0000-000000000008', CURRENT_DATE, 20700, 175000, -6.4, -0.38, 54.1, 'declining');

-- 3. Insert Initial Model Run & Evaluation Metrics
INSERT INTO public.model_runs (id, model_name, model_type, hyperparameters, training_sample_size, evaluation_split) VALUES
('b0000000-0000-0000-0000-000000000001', 'Ensemble Random Forest + Prophet (PH Locale)', 'Ensemble', '{"n_estimators": 150, "max_depth": 12, "seasonality_mode": "additive"}', 56000, 'Chronological 80/20 train/test split on PH social data')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.model_metrics (model_run_id, mae, rmse, mape, baseline_mae) VALUES
('b0000000-0000-0000-0000-000000000001', 2.84, 3.92, 4.88, 8.65);

-- 4. Insert Forward Predictions
INSERT INTO public.predictions (topic_id, model_run_id, target_date, horizon_days, predicted_popularity, confidence_lower, confidence_upper, predicted_engagement, expected_growth_pct, classification) VALUES
('a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '7 days', 7, 103.0, 98.0, 108.0, 495000, 26.5, 'High'),
('a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '30 days', 30, 116.4, 108.0, 125.0, 495000, 26.5, 'High'),
('a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '7 days', 7, 98.0, 92.0, 104.0, 410000, 34.2, 'High'),
('a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '30 days', 30, 112.0, 103.0, 121.0, 410000, 34.2, 'High');

-- 5. Insert Import History
INSERT INTO public.import_history (filename, imported_at, total_rows, valid_rows, duplicates_detected, missing_values_handled, status) VALUES
('ph_tiktok_viral_trends_nov2026.csv', NOW() - INTERVAL '1 day', 35000, 34620, 280, 100, 'Completed'),
('ph_facebook_public_posts_q4.csv', NOW() - INTERVAL '3 days', 28000, 27550, 310, 140, 'Completed'),
('ph_instagram_travel_food_reels.csv', NOW() - INTERVAL '5 days', 16500, 16280, 150, 70, 'Completed');
