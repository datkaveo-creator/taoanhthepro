
export interface IdPhotoOptions {
  gender: string;
  expression: string;
  attire: string;
  hairstyle: string;
  accessory: string;
  background: string;
  printSize: string;
}

export interface Option {
  label: string;
  value: string;
}

export interface OptionCategory {
  title: string;
  categoryKey: keyof IdPhotoOptions;
  options: string[];
}