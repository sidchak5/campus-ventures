import Common "common";

module {
  public type EventType = {
    #social;
    #academic;
    #sports;
  };

  public type Event = {
    id : Common.ItemId;
    title : Text;
    description : Text;
    date : Text;
    time : Text;
    location : Text;
    organizer : Common.UserId;
    capacity : Nat;
    attendeeCount : Nat;
    eventType : EventType;
    createdAt : Common.Timestamp;
  };
};
