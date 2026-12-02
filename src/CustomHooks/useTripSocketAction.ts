import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type IUserInterface from "../Interface/DataInterface/IUserDetails";
import type IMessageTrip from "../Interface/DataInterface/IMessageTrip";
import type IFinalItineraryResponse from "../Interface/DataInterface/IFinalItineraryResponse";
import APIService from "../Services/APIService";
import type ITripHotelData from "../Interface/DataInterface/ITripHotel";
import type IGroupHubMessage from "../Interface/DataInterface/IGroupHubMessage";
import type ITripFlightData from "../Interface/DataInterface/ITripFlightData";
import type { INotifyConfig } from "../Interface/DataInterface/INotificationConfig";

const SERVER_URL = "http://localhost:3000"; // change to your server URL
const socket = io(SERVER_URL, { autoConnect: false });

const useTripSocketAction = (onNewGroupMessage?: () => void) => {
  const onNewGroupMessageRef = useRef(onNewGroupMessage);
  onNewGroupMessageRef.current = onNewGroupMessage;
  const [notificationConfig, setNotificationConfig] =useState<INotifyConfig>({open: false,type: "",message: "",duration: undefined});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<Array<IMessageTrip>>([]);
  const [finalItinerary, setFinalItinerary] = useState<IFinalItineraryResponse | null>(null);
  const [isFinalItineraryReceived, setIsFinalItineraryReceived] = useState<boolean>(false);
  const [tripSuggestionsDate , setTripSuggestionsDate] = useState<{ startDate: Date | null, endDate: Date | null }>({ startDate: null, endDate: null });
  const { tripId } = useParams();
  const userDetails = useSelector(
    (state: any) => state.userDetails as IUserInterface,
  );
  const userID = userDetails.userID;
  const userName = userDetails.userName;

  useEffect(() => {
    socket.connect();
    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
  const registered: Array<[string, (...args: any[]) => void]> = [];
  const on = (event: string, handler: (...args: any[]) => void) => {
    socket.on(event, handler);
    registered.push([event, handler]);
  };

  on("room:joined", (data: { userName: string }) => {
    const { userName } = data;
    if (userName !== userDetails.userName) {
      setNotificationConfig({
        open: true,
        type: "userJoin",
        message: userName,
        duration: 3000,
      });
    }
  });

  on("room:oldChatDetails", (oldMessages: any) => {
    // setMessages(oldMessages);
    const { response } = oldMessages;
    const message1: IMessageTrip[] = []
    response.data.forEach((message: any) => {
      if(message.response === "") return;
      const obj: IMessageTrip = {
        ID: `${message.id}-messageKey`,
        userID: message.userID,
        tripID: message.tripID,
        message: message.message,
        timestamp: new Date(message.messageDate),
        response: JSON.parse(message.response),
      };
      if (obj.response && obj.response.type === "final-itinerary") {
        setIsFinalItineraryReceived(true);
      }
      message1.push(obj);
    });
    setMessages(message1);
  });

  on("room:chat-response", (response) => {
    const { data } = response;

    setMessages((prevMessages) => [...prevMessages, data]);
    setIsLoading(false);

    let assistantResponse = data?.response;

    if (typeof assistantResponse === "string") {
        try {
            assistantResponse = JSON.parse(assistantResponse);
        } catch {
            assistantResponse = null;
        }
    }

    if (assistantResponse?.type === "final-itinerary") {
        console.log("Final itinerary received from AI");
        setIsFinalItineraryReceived(true);
    }
});

  on("room:setTripStartAndEnd-response", (response) => {
    const { startDate, endDate } = response;
    setFinalItinerary((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      };
    });
    setNotificationConfig(() => {
      return {
        open: true,
        type: "alert",
        message: "Trip dates have been updated",
        duration: 3000,
      };
    });
  });

  on("room:setTripBudget-response", (_) => {
    // const { budget } = response;
    setNotificationConfig({
      open: true,
      type: "alert",
      message: "Trip budget has been updated",
      duration: 3000,
    });
  });

  on("room:addExpense-response", (response) => {
    const { success, data } = response;
    if (success) {
      setNotificationConfig({
        open: true,
        type: "expense-added",
        message: data,
        duration: 3000,
      });
    } else {
      setNotificationConfig({
        open: true,
        type: "error",
        message: "Failed to add expense",
        duration: 3000,
      });
    }
  });

  on("room:hotelRequest-response", (response) => {
    setIsLoading(false);
    setMessages((prevMessages) => [...prevMessages, response]);
  });

  on("room:editTripName-response", ()=>{
    setNotificationConfig({
      open: true,
      type: "alert",
      message: "Trip name has been updated",
      duration: 3000,
    });
  });

  on("room:createTripHotel-response", (response) => {
    if(response.success) {
      if(response.data === "wishlist") {
        setNotificationConfig({
          open: true,
          type: "alert",
          message: "Hotel has been added to your wishlist",
          duration: 3000,
        });
      } else if(response.data === "booked") {
        setNotificationConfig({
          open: true,
          type: "success",
          message: "Hotel has been added to your booked list",
          duration: 3000,
        });
      }
    }
  });
  
socket.on("room:createTripFlight-response", (response) => {
  if (response.success) {
      if (response.data === "booked") {
          setNotificationConfig({
              open: true,
              type: "success",
              message: "Flight has been added to your booked list",
              duration: 3000,
          });
      }
  } else {
      setNotificationConfig({
          open: true,
          type: "alert",
          message: "Failed to book flight. Please try again.",
          duration: 3000,
      });
  }
});

  on("room:suggestedTripDates-response" , (response) => {
    if(response.success && response.data) {
      const { startDate, endDate } = response.data;
      setTripSuggestionsDate({ startDate: new Date(startDate), endDate: new Date(endDate) });
    }
  })

  on("room:newGroupMessage-response", (response) => {
    if(response.success) {
      const {type , userName} = response.data;
      setNotificationConfig({
        open: true,
        type: "success",
        message: `New group message of type "${type}" sent by ${userName}`,
        duration: 3000,
      });
      onNewGroupMessageRef.current?.();
    }
    else {
      setNotificationConfig({
        open: true,
        type: "error",
        message: "Failed to send new group message",
        duration: 3000,
      });
    }
  });

  return () => {
    registered.forEach(([event, handler]) => socket.off(event, handler));
  };
  }, [userDetails.userName]);

  const editTripName = (newTripName: string) => {
    socket.emit("room:editTripName", { tripID: tripId, newTripName });
  };

  const setTripDate = (startDate: string, endDate: string) => {
    socket.emit("room:setTripStartAndEnd", {
        tripID: tripId,
        startDate,
        endDate
    });
};
  const setTripBudget = (budget: number) => {
    socket.emit("room:setTripBudget", { tripID: tripId, budget });
  };

  const sendMessageHandler = async (userPrompt: string) => {
    // room:chat
    socket.emit("room:chat", { tripID: tripId, userPrompt, userID });
    setIsLoading(true);
  };

  const bookHotelHandler = (hotel : ITripHotelData) => {
    hotel.base62 = tripId;
    socket.emit("room:createTripHotel" , {
      tripHotelData: hotel,
      type: "booked",
      id: hotel.id?.toString(),
      userId : userID,
      userName : userName,
    })
  };
 
  const bookFlightHandler = (flight: ITripFlightData) => {
    flight.base62 = tripId;

    socket.emit("room:createTripFlight", {
        tripFlightData: flight,
        userId: userID,
        userName: userName,
    });
};

  const addHotelToWishList = (hotel : ITripHotelData) => {
    hotel.base62 = tripId;
    socket.emit("room:createTripHotel" , {
      tripHotelData: hotel,
      type: "wishlist"
    })
  };

  const searchHotelHandler = () => {
    setIsLoading(true);
    socket.emit("room:hotelRequest", { tripID: tripId, userPrompt : "Suggest the hotels according to itinerary", userID });
  };

  const sendNewMessage = (type : "announcement" | "medical-emergency" | "poll" | "opinion" | "check-ins" , message: IGroupHubMessage) => {
    socket.emit("room:newGroupMessage" , {
      userID, userName, message : {
        type,
        content: message.content,
        base62: tripId,
        options: message.options || [],
        imageUrl: message.imageUrl || undefined,
      }
    })
  };

 
useEffect(() => {
  if (!tripId || !userID || !userDetails.userName) {
      return;
  }

  socket.emit("room:join", {
      tripID: tripId,
      userID: userID,
      userName: userDetails.userName,
  });

}, [tripId, userID, userDetails.userName]);


  useEffect(() => {
    const timeOutID = setTimeout(() => {
      if (tripId && userID) {
        socket.emit("room:fetchOldChat", { tripID: tripId, userID: userID });
      }
    }, 1000);

    return () => {
      clearTimeout(timeOutID);
    };
  }, [userID, tripId]);

  const getFinalItinerary = async () => {
    if (!tripId) {
      console.warn("Cannot fetch final itinerary: tripId is missing");
      return;
  }
    // /trip/fetchFinalItinerary
    const apiServiceInstance = new APIService();
    const response = await apiServiceInstance.postRequest<any>(
      "/trip/fetchFinalItinerary",
      { tripID: tripId },
    );
    if (response && response.data) {
      setFinalItinerary({
        ...(JSON.parse(response.data.tripItinerary) as IFinalItineraryResponse),
        countUserOnTrip: response.data.countUserOnTrip,
        startDate: response.data.startDate,
        endDate: response.data.endDate,
        budget: response.data.budget,
      });
    }
  };

  const addExpense = (
    paidBy: { userId: number; userName: string },
    totalAmount: number,
    title: string,
    category: string,
    spendAt: Date,
    splitMethod: "equal" | "percentage" | "custom" | "ratio",
    splitAmong: { userId: number; userName: string; amount: number }[],
    notes?: string,
  ) => {
    // { tripID, paidBy, totalAmount, title, category, spendAt, splitMethod, splitAmong, notes }
    socket.emit("room:addExpense", {
      tripID: tripId,
      totalAmount,
      paidBy,
      title,
      category,
      spendAt,
      splitMethod,
      splitAmong,
      notes,
    });
  };

  useEffect(() => {
    if (isFinalItineraryReceived && tripId) {
        getFinalItinerary();
    }
}, [isFinalItineraryReceived, tripId]);

//   return { notificationConfig,sendMessageHandler,messages,isLoading,finalItinerary,setTripDate,setTripBudget,addExpense,searchHotelHandler,editTripName,addHotelToWishList, bookHotelHandler,bookFlightHandler, sendNewMessage , tripSuggestionsDate };
  return { notificationConfig,sendMessageHandler , setNotificationConfig,messages,isLoading,finalItinerary,setTripDate,setTripBudget,addExpense,searchHotelHandler,editTripName,addHotelToWishList, bookHotelHandler, sendNewMessage , tripSuggestionsDate };
};

export default useTripSocketAction;
