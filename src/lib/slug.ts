import "server-only";
import { customAlphabet } from "nanoid";

// Без схожих символів (0/O, 1/l/I), лише нижній регістр — зручно диктувати й набирати.
const alphabet = "23456789abcdefghijkmnpqrstuvwxyz";

/** 10 символів з 32-символьного алфавіту ≈ 2^50 варіантів — неможливо підібрати перебором. */
export const generateInvitationSlug = customAlphabet(alphabet, 10);
