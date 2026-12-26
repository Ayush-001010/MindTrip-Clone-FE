export default interface IWeatherResponse {
    temperature: number;
    condition: "sunny" | "cloudy" | "rainy" | "snowy" |  "stormy"
    chanceOfRain: number;
    chanceOfSnow: number;
}