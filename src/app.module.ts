import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './modules/products/products.module';
import { ConsultationsModule } from './modules/consultations/consultations.module';
import { TrackingModule } from './modules/tracking/tracking.module';
import { ChatbotModule } from './modules/chatbot/chatbot.module';
import { ProductCategoriesModule } from './modules/product-categories/product-categories.module';
import { BrandsModule } from './modules/brands/brands.module';
import { ProductTagsModule } from './modules/product-tags/product-tags.module';

@Module({
  imports: [
    PrismaModule,
    ProductsModule,
    ProductCategoriesModule,
    BrandsModule,
    ProductTagsModule,
    ConsultationsModule,
    TrackingModule,
    ChatbotModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
