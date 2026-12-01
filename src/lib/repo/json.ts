// Modo plantilla: lee las 24 apps de ejemplo de data/days.example.json.
// Quien clona el repo puede editar ese archivo y tener su calendario sin base de datos.
import days from '../../../data/days.example.json';
import type { DayApp } from '../types';
import type { Repo } from './index';

const apps = days as DayApp[];

export function jsonRepo(): Repo {
  return {
    async getApp(day) {
      return apps.find((app) => app.day === day) ?? null;
    },
  };
}
