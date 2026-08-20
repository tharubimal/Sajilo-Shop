import { Outlet } from "react-router-dom";
import { ShoppingBag, ShieldCheck, Truck } from "lucide-react";

const Layout = () => {
  return (
    <div className="min-h-screen bg-stone-100 lg:grid lg:grid-cols-2">
      {/* Left Branding Section */}
      <div className="relative hidden overflow-hidden bg-zinc-950 lg:flex">
        {/* Decorative background */}
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl" />

        <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
          {/* Logo */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg">
                <ShoppingBag size={23} />
              </div>

              <span className="text-2xl font-bold tracking-tight text-white">
                Sajilo<span className="text-orange-400">Shop</span>
              </span>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-orange-400">
              Nepal's Local Marketplace
            </p>

            <h1 className="text-5xl font-bold leading-tight text-white xl:text-6xl">
              Shop handmade.
              <br />
              <span className="text-orange-400">Shop local.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-400">
              Discover unique handmade products from talented Nepali
              creators and bring something special into your everyday life.
            </p>

            {/* Trust indicators */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              <div>
                <ShieldCheck className="mb-3 text-orange-400" size={22} />
                <p className="text-sm font-semibold text-white">
                  Secure
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Safe account
                </p>
              </div>

              <div>
                <ShoppingBag className="mb-3 text-orange-400" size={22} />
                <p className="text-sm font-semibold text-white">
                  Local
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Nepali products
                </p>
              </div>

              <div>
                <Truck className="mb-3 text-orange-400" size={22} />
                <p className="text-sm font-semibold text-white">
                  Easy
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Simple shopping
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-sm text-zinc-600">
            © {new Date().getFullYear()} SajiloShop. Made in Nepal.
          </p>
        </div>
      </div>

      {/* Right Authentication Section */}
      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:min-h-screen">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="mb-8 flex items-center justify-center lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg">
                <ShoppingBag size={23} />
              </div>

              <span className="text-2xl font-bold text-zinc-900">
                Sajilo<span className="text-orange-500">Shop</span>
              </span>
            </div>
          </div>

          {/* Login/Register gets rendered here */}
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;