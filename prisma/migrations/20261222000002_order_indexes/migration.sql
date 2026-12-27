-- CreateIndex
CREATE INDEX `orders_status_total_amount_idx` ON `orders`(`status`, `total_amount`);

-- CreateIndex
CREATE INDEX `orders_status_expired_at_idx` ON `orders`(`status`, `expired_at`);
