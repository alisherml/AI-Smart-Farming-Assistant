import { API_BASE_URL } from "../config";

const BASE_URL = API_BASE_URL.replace(/\/+$/, "");

export async function analyzeDisease(imageFile) {
  const formData = new FormData();

  formData.append("file", imageFile);

  const response = await fetch(
  `${BASE_URL}/api/v1/disease/analyze`,
  {
    method: "POST",
    body: formData,
  }
);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || result.message || "Image analysis failed."
    );
  }

  return result;

}