// Season calendar: days, seasons, star crops, weather forecast.
// Written fresh for this entry.
import { SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, WEATHER, seasonOf, dayInSeason } from './config.js';
import { pick } from './random.js';

const WEATHER_TABLE = ['sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'cloudy', 'cloudy', 'cloudy', 'rain', 'rain'];

export class Calendar {
  constructor(rng) {
    this.rng = rng;
    this.day = 1;
    // Pre-roll the whole year's weather so the calendar strip is a real forecast.
    this.forecast = [];
    for (let d = 1; d <= TOTAL_DAYS; d++) {
      this.forecast.push(pick(rng, WEATHER_TABLE));
    }
  }

  season() {
    return seasonOf(this.day);
  }

  dayInSeason() {
    return dayInSeason(this.day);
  }

  weatherToday() {
    return WEATHER[this.forecast[this.day - 1]];
  }

  weatherOn(day) {
    return WEATHER[this.forecast[day - 1]];
  }

  seasonDayList() {
    const start = (this.seasonIndex() * DAYS_PER_SEASON) + 1;
    const days = [];
    for (let i = 0; i < DAYS_PER_SEASON; i++) days.push(start + i);
    return days;
  }

  seasonIndex() {
    return Math.min(SEASONS.length - 1, Math.floor((this.day - 1) / DAYS_PER_SEASON));
  }

  isLastDay() {
    return this.day >= TOTAL_DAYS;
  }

  advance() {
    if (this.day < TOTAL_DAYS) this.day += 1;
  }

  starCrop() {
    return this.season().star;
  }
}
