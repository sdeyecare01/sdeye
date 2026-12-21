
import { createClient } from "@supabase/supabase-js";
import API from "./api";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Visiglasses Supabase configuration is missing.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Fetch active eyewear products
export const getProducts = async () => {
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      images:product_images (
        id,
        product_id,
        image_url
      )
    `)
    .eq("is_active", true)
    .order("id", { ascending: false });

  if (error) {
    console.error("Visiglasses product retrieval error:", error);
    throw error;
  }

  return data || [];
};

// Fetch one active eyewear product
export const getProductById = async (id) => {
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      images:product_images (
        id,
        product_id,
        image_url
      )
    `)
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error("Visiglasses product retrieval error:", error);
    throw error;
  }

  return data;
};


// Fetch active accessory categories from the public FastAPI endpoint.
export const getAccessoryCategories = async () => {
  const { data } = await API.get("/accessory-categories");
  return Array.isArray(data) ? data : [];
};

export const getOfferProducts = async (offerId) => {
  const { data } = await API.get("/offer-products", {
    params: offerId ? { offer_id: offerId } : {},
  });
  return Array.isArray(data) ? data : [];
};

