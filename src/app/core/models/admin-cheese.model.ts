export interface AdminCheeseDto {
  id: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  imageUrl: string;
  origin: string;

  type: string;
  flavors: string[];

  intensity: number;
  price: number;
  available: boolean;
}

export interface CreateUpdateCheeseRequest {
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  imageUrl: string;
  origin: string;

  type: string;
  flavors: string[];

  intensity: number;

  price: number;
  available: boolean;
}
