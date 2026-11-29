"use server";

import { revalidatePath } from "next/cache";
import { currentAthlete } from "@/lib/auth";
import { db, check } from "@/lib/db";
import { PLAN_SPORTS } from "@/lib/calendar";

const positive = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return v !== null && v !== "" && Number.isFinite(n) && n > 0 ? n : null;
};

/** The fields of a planned session from the form, validated. */
function readPlan(formData: FormData) {
  const date = String(formData.get("date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Pick a date");
  const sportValue = formData.get("sport");
  const sport = PLAN_SPORTS.find((s) => s === sportValue) ?? "other";
  const minutes = positive(formData.get("minutes"));
  const km = positive(formData.get("km"));
  const fallback = { ride: "Ride", run: "Run", strength: "Strength", other: "Session" }[sport];
  return {
    date,
    sport,
    title: String(formData.get("title") || "").trim().slice(0, 80) || fallback,
    duration_s: minutes ? Math.round(minutes * 60) : null,
    distance_m: km ? Math.round(km * 1000) : null,
    notes: String(formData.get("notes") || "").trim().slice(0, 500) || null,
  };
}

export async function createPlanned(formData: FormData) {
  const athleteId = await currentAthlete();
  if (!athleteId) throw new Error("Not logged in");
  check(await db().from("planned_workouts").insert({ athlete_id: athleteId, ...readPlan(formData) }));
  revalidatePath("/calendar");
  revalidatePath("/");
}

export async function updatePlanned(id: string, formData: FormData) {
  const athleteId = await currentAthlete();
  if (!athleteId) throw new Error("Not logged in");
  check(await db().from("planned_workouts").update(readPlan(formData)).eq("id", id).eq("athlete_id", athleteId));
  revalidatePath("/calendar");
  revalidatePath("/");
}

export async function deletePlanned(id: string) {
  const athleteId = await currentAthlete();
  if (!athleteId) throw new Error("Not logged in");
  check(await db().from("planned_workouts").delete().eq("id", id).eq("athlete_id", athleteId));
  revalidatePath("/calendar");
  revalidatePath("/");
}
