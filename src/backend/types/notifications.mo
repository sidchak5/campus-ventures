import Common "common";

module {
  public type NotificationType = {
    #match;
    #coin;
    #order;
    #event;
    #message;
  };

  public type Notification = {
    id : Common.ItemId;
    userId : Common.UserId;
    notifType : NotificationType;
    message : Text;
    read : Bool;
    timestamp : Common.Timestamp;
    refId : Text;
  };
};
