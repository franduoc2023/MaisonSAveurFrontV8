export type ProductType = 'WINE' | 'CHEESE';

export interface AdminProductDto {
  id: string;
  type: ProductType;
  nameEn: string;
  nameFr: string;
  imageUrl: string;
  origin: string;
  price: number;      // BigDecimal -> number
  available: boolean;
}
