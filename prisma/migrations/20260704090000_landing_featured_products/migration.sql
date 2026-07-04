-- CreateTable
CREATE TABLE "LandingFeaturedProduct" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "badge" TEXT,
    "titleOverride" TEXT,
    "descriptionOverride" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LandingFeaturedProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LandingFeaturedProduct_productId_key" ON "LandingFeaturedProduct"("productId");

-- CreateIndex
CREATE INDEX "LandingFeaturedProduct_isActive_sortOrder_idx" ON "LandingFeaturedProduct"("isActive", "sortOrder");

-- AddForeignKey
ALTER TABLE "LandingFeaturedProduct" ADD CONSTRAINT "LandingFeaturedProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
