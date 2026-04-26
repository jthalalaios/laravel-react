-- init.sql

DO $$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'laravel-react-app') THEN
      CREATE DATABASE "laravel-react-app";
   END IF;
END$$;

DO $$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'laravel-react-app_user') THEN
      CREATE USER "laravel-react-app_user" WITH PASSWORD '123TestLaravelReactUser#321!';
   ELSE
      ALTER USER "laravel-react-app_user" WITH PASSWORD '123TestLaravelReactUser#321!';
   END IF;
END$$;

GRANT ALL PRIVILEGES ON DATABASE "laravel-react-app" TO "laravel-react-app_user";
\c "laravel-react-app";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO "laravel-react-app_user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO "laravel-react-app_user";
GRANT USAGE ON SCHEMA public TO "laravel-react-app_user";