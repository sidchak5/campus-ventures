import Common "common";

module {
  public type MatchStatus = {
    #pending;
    #accepted;
    #declined;
  };

  public type Match = {
    id : Common.ItemId;
    userId1 : Common.UserId;
    userId2 : Common.UserId;
    status : MatchStatus;
    createdAt : Common.Timestamp;
    acceptedAt : ?Common.Timestamp;
  };

  public type Message = {
    id : Common.ItemId;
    matchId : Common.ItemId;
    senderUserId : Common.UserId;
    text : Text;
    timestamp : Common.Timestamp;
  };
};
