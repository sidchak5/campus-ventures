import Common "common";

module {
  public type CoinAction = {
    #login;
    #rsvp;
    #attend;
    #order;
    #bookReserve;
    #bookReturn;
    #sale;
    #lostFound;
    #match;
    #message;
  };

  public type CoinTx = {
    id : Common.ItemId;
    userId : Common.UserId;
    action : CoinAction;
    amount : Int;
    timestamp : Common.Timestamp;
    refId : Text;
  };

  public type LeaderboardEntry = {
    userId : Common.UserId;
    name : Text;
    coinBalance : Nat;
    rank : Nat;
  };
};
