import type { Route } from "../router";
import { accountRoutes } from "./account";
import { authRoutes } from "./auth";
import { destinationRoutes } from "./destinations";
import { myBookingRoutes } from "./myBookings";
import { reviewRoutes } from "./reviews";
import { userRoutes } from "./users";
import { wishlistRoutes } from "./wishlist";

export const routes: Route[] = [
  ...authRoutes,
  ...accountRoutes,
  ...destinationRoutes,
  ...wishlistRoutes,
  ...reviewRoutes,
  ...myBookingRoutes,
  ...userRoutes,
];
