import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  // 2. Cấu hình Validation toàn cục cho các DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Tự động loại bỏ các field không được định nghĩa trong DTO
      transform: true, // Tự động convert kiểu dữ liệu (VD: string sang number)
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Hoàng Long Motorbike Parts API')
    .setDescription(
      'Tài liệu API hệ thống Landing Page & Hệ thống hỗ trợ dịch vụ dầu nhớt',
    )
    .setVersion('1.0')
    .addBearerAuth() // Sẵn sàng nếu sau này làm thêm tính năng Auth cho Admin
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);

  console.log(`Application is running on: http://localhost:3000`);
  console.log(
    `Swagger documentation available at: http://localhost:3000/api/docs`,
  );
}
void bootstrap();
