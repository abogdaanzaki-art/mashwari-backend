import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { AddressService } from './address.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  create(@Req() req:{user:{id:number}}, @Body() createAddressDto: CreateAddressDto) {
    return this.addressService.create(req.user.id, createAddressDto);
  }

  @Get()
  findAll() {
    return this.addressService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.addressService.findOne(+id);
  }

  @Patch(':id')
update(
  @Param('id') id: number,
  @Req() req: { user: { id: number } },
  @Body() updateAddressDto: UpdateAddressDto,
) {
  return this.addressService.update(
    +id,
    req.user.id,
    updateAddressDto,
  );
}
 @Delete(':id')
remove(
  @Param('id') id: number,
  @Req() req: { user: { id: number } },
) {
  return this.addressService.remove(
    +id,
    req.user.id,
  );
}
}
