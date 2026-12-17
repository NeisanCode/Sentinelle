export type BoundingBox = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type Detection = {
  bbox: BoundingBox;
  score: number;
};

export type DetectionMessage = {
  type: "detections";
  width: number;
  height: number;
  count: number;
  faces: Detection[];
};

export type ErrorMessage = {
  type: "error";
  message: string;
};

export type ServerMessage = DetectionMessage | ErrorMessage;
