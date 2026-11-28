// Loader do seed (gerado por scoring/build_seed.py + score.py, copiado por `npm run data`).
import type { Account, Deal, Product, ScoringConfig, Seed, TeamMember } from "../types";
import deals from "@/data/deals.json";
import team from "@/data/team.json";
import products from "@/data/products.json";
import accounts from "@/data/accounts.json";
import config from "@/data/scoring-config.json";

export const seed: Seed = {
  deals: deals as Deal[],
  team: team as TeamMember[],
  products: products as Product[],
  accounts: accounts as Account[],
  config: config as ScoringConfig,
};

/** Data de referência do app ("hoje" = 2017-12-31, fim do dataset). */
export const TODAY = seed.config.today;
