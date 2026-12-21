export interface IItineraryDetails {
  id: number;
  placeNames: string[];
  createdBy: number;
  createdAt: Date;
  budget: number;
  updatedAt: Date;
  tripStartDate: Date;
  tripEndDate: Date;
  status: "planned" | "ongoing" | "completed" | "cancelled";
  isSelected?: boolean;
}

export interface IItineraryPlaceDetails {
  blogIds: number[];
  reelIds: number[];
  longitude: number;
  latitude: number;
  placeName: string;
  placeType: "popular place" | "quite place";
  overview: string;
  placeHistory: string;
  userId: {
    userId: number;
    userName: string;
  }[];
  youMightWantToAsk: string[];
};

export interface IItineraryDestination {
  message: string;
  followUpQuestions: string;
  data: IItineraryPlaceDetails[];
}
