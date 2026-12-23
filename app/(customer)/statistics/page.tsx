"use client";

import React, { useMemo } from "react";
import { db } from "@/lib/instant";
import type { Order } from "@/types";
import { TrendingUp, Award, BarChart3 } from "lucide-react";
import { formatPrice } from "@/lib/format-price";

export default function StatisticsPage() {
  const { isLoading, error, data } = db.useQuery({
    orders: {},
  });

  // Calculate dish statistics from all orders
  const dishStats = useMemo(() => {
    // A record left with only a status by a Remove or mark-as-paid racing a Delete has no items: leave it out
    const orders = ((data?.orders || []) as Order[]).filter((order) => order.items);

    // Aggregate all dishes across all orders
    const dishMap: {
      [key: string]: {
        name: string;
        totalQuantity: number;
        category: string;
        totalRevenue: number;
      }
    } = {};

    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (dishMap[item.id]) {
          dishMap[item.id].totalQuantity += item.quantity;
          dishMap[item.id].totalRevenue += item.price * item.quantity;
        } else {
          dishMap[item.id] = {
            name: item.name,
            totalQuantity: item.quantity,
            category: item.category,
            totalRevenue: item.price * item.quantity,
          };
        }
      });
    });

    // Convert to array and sort by quantity
    return Object.entries(dishMap)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.totalQuantity - a.totalQuantity);
  }, [data?.orders]);

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    const orders = ((data?.orders || []) as Order[]).filter((order) => order.items);
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    const totalDishes = dishStats.reduce((sum, dish) => sum + dish.totalQuantity, 0);

    return { totalOrders, totalRevenue, totalDishes };
  }, [data?.orders, dishStats]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-neon-red/30 border-t-neon-red"></div>
          <p className="uppercase tracking-widest text-ink-muted">Caricamento statistiche...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md border border-neon-red/40 bg-neon-red/10 px-4 py-3 text-neon-red">
        Errore durante il caricamento delle statistiche: {error.message}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Page Header */}
      <div className="text-center">
        <div className="mb-4 flex items-center justify-center gap-3">
          <BarChart3 size={40} className="text-neon-red" />
          <h1 className="font-display text-4xl uppercase tracking-wide text-neon-red neon-text neon-red-text sm:text-5xl">
            Statistiche Piatti
          </h1>
        </div>
        <p className="text-lg text-ink-muted">
          Scopri cosa preferiscono i nostri clienti
        </p>
      </div>

      {/* Overall Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          icon={<BarChart3 size={32} />}
          title="Ordini Totali"
          value={overallStats.totalOrders.toLocaleString()}
          accent="red"
        />
        <StatCard
          icon={<TrendingUp size={32} />}
          title="Piatti Venduti"
          value={overallStats.totalDishes.toLocaleString()}
          accent="jade"
        />
        <StatCard
          icon={<Award size={32} />}
          title="Fatturato Totale"
          value={formatPrice(overallStats.totalRevenue)}
          accent="gold"
        />
      </div>

      {/* Most Popular Dishes */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-6 flex items-center gap-2 font-display text-2xl uppercase tracking-wide text-ink">
          <TrendingUp className="text-neon-red" />
          Piatti Più Popolari
        </h2>

        {dishStats.length === 0 ? (
          <p className="py-8 text-center text-ink-muted">
            Nessun ordine ancora. Le statistiche appariranno quando i clienti inizieranno a ordinare!
          </p>
        ) : (
          <div className="space-y-4">
            {dishStats.map((dish, index) => (
              <DishStatCard
                key={dish.id}
                dish={dish}
                rank={index + 1}
                maxQuantity={dishStats[0]?.totalQuantity || 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  accent: "red" | "jade" | "gold";
}

const accentMap = {
  red: { icon: "border-neon-red/60 bg-neon-red/10 text-neon-red", glow: "hover:shadow-neon-red hover:border-neon-red/50", value: "text-neon-red neon-text neon-red-text" },
  jade: { icon: "border-jade/60 bg-jade/10 text-jade", glow: "hover:shadow-neon-jade hover:border-jade/50", value: "text-jade neon-text neon-jade-text" },
  gold: { icon: "border-gold/60 bg-gold/10 text-gold", glow: "hover:shadow-neon-gold hover:border-gold/50", value: "text-gold neon-text neon-gold-text" },
};

function StatCard({ icon, title, value, accent }: StatCardProps) {
  const a = accentMap[accent];
  return (
    <div className={`rounded-xl border border-border bg-surface p-6 transition-all hover:scale-[1.02] ${a.glow}`}>
      <div className="mb-4 flex items-center justify-between">
        <div className={`rounded-full border p-3 ${a.icon}`}>{icon}</div>
      </div>
      <p className="mb-1 text-sm font-medium uppercase tracking-wide text-ink-muted">{title}</p>
      <p className={`font-display text-3xl ${a.value}`}>{value}</p>
    </div>
  );
}

interface DishStatCardProps {
  dish: {
    id: string;
    name: string;
    totalQuantity: number;
    category: string;
    totalRevenue: number;
  };
  rank: number;
  maxQuantity: number;
}

function DishStatCard({ dish, rank, maxQuantity }: DishStatCardProps) {
  const percentage = (dish.totalQuantity / maxQuantity) * 100;

  // Medal colors for top 3 — neon glow
  const getMedalColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "border-gold/60 bg-gold/15 text-gold shadow-neon-gold";
      case 2:
        return "border-ink-muted/50 bg-ink-muted/15 text-ink";
      case 3:
        return "border-neon-red/50 bg-neon-red/15 text-neon-red shadow-neon-red";
      default:
        return "border-border bg-surface-raised text-ink-muted";
    }
  };

  // Progress bar gradient — gold for #1, jade for others
  const barColor =
    rank === 1
      ? "from-gold/70 to-gold"
      : "from-neon-red/60 to-neon-red";

  return (
    <div className="group rounded-xl border border-border bg-surface-raised p-4 transition-all hover:border-neon-red/50 hover:shadow-neon-red">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {/* Rank Badge */}
          <div
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border font-bold ${getMedalColor(rank)}`}
          >
            {rank <= 3 ? <Award size={20} /> : rank}
          </div>

          {/* Dish Info */}
          <div className="flex-1">
            <h3 className="text-lg font-bold text-ink">{dish.name}</h3>
            <p className="text-sm text-ink-muted">{dish.category}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="text-right">
          <p className="font-display text-2xl text-gold">
            {dish.totalQuantity}
          </p>
          <p className="text-sm text-ink-muted">ordini</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-2 h-3 overflow-hidden rounded-full bg-bg">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Revenue */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-ink-muted">Fatturato</span>
        <span className="font-semibold text-gold">
          {formatPrice(dish.totalRevenue)}
        </span>
      </div>
    </div>
  );
}

