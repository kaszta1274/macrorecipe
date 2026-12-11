-- +goose Up
ALTER TABLE ingredients
    ADD CONSTRAINT check_macros_sum CHECK (protein + fat + carbohydrates <= 100);

-- +goose Down
ALTER TABLE ingredients
    DROP CONSTRAINT check_macros_sum;