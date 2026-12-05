import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Req } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
create(
  @Req() req: { user: { id: number } },
  @Body() createPaymentDto: CreatePaymentDto,
) {
  return this.paymentsService.create(
    req.user.id,
    createPaymentDto,
  );
}

  @Get()
  findAll() {
    return this.paymentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentsService.findOne(+id);
  }

  @Patch(':id')
update(
  @Param('id', ParseIntPipe) id: number,
  @Req() req: { user: { id: number } },
  @Body() updatePaymentDto: UpdatePaymentDto,
) {
  return this.paymentsService.update(
    id,
    req.user.id,
    updatePaymentDto,
  );
}

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentsService.remove(+id);
  }
}
