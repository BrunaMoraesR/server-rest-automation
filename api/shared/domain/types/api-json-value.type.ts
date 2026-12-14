export interface ApiJsonObject {
  [key: string]: ApiJsonValue;
}

export type ApiJsonValue =
  | boolean
  | null
  | number
  | string
  | ApiJsonObject
  | ApiJsonValue[];
