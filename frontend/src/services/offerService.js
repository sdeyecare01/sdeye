import API from "./api";

export const getActiveOfferBanners = async () => {
  const { data } = await API.get("/offer-banners");
  return Array.isArray(data) ? data : [];
};
