export interface AdminWineDto {
  id: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  imageUrl: string;
  origin: string;
  grape: string;

  type: string;
  flavors: string[];

  sweetnessLevel: number;
  body: number;

  price: number;
  available: boolean;

  alcoholPercentage?: number;
  servingTemperature?: string;
}

export interface CreateUpdateWineRequest {
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  imageUrl: string;
  origin: string;
  grape: string;

  type: string;
  flavors: string[];

  sweetnessLevel: number;
  body: number;

  price: number;
  available: boolean;

  alcoholPercentage?: number;
  servingTemperature?: string;
}
