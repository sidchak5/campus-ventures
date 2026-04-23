import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Types "../types/matches";
import Common "../types/common";

module {
  public type MatchMap = Map.Map<Common.ItemId, Types.Match>;
  public type MessageMap = Map.Map<Common.ItemId, Types.Message>;

  public func createMatch(
    matches : MatchMap,
    id : Common.ItemId,
    userId1 : Common.UserId,
    userId2 : Common.UserId,
    createdAt : Common.Timestamp,
  ) : Types.Match {
    let match : Types.Match = {
      id;
      userId1;
      userId2;
      status = #pending;
      createdAt;
      acceptedAt = null;
    };
    matches.add(id, match);
    match;
  };

  public func getMatch(matches : MatchMap, id : Common.ItemId) : ?Types.Match {
    matches.get(id);
  };

  public func respondToMatch(
    matches : MatchMap,
    id : Common.ItemId,
    status : Types.MatchStatus,
    acceptedAt : ?Common.Timestamp,
  ) : ?Types.Match {
    switch (matches.get(id)) {
      case null null;
      case (?existing) {
        let updated = { existing with status; acceptedAt };
        matches.add(id, updated);
        ?updated;
      };
    };
  };

  public func getUserMatches(matches : MatchMap, userId : Common.UserId) : [Types.Match] {
    let result = List.empty<Types.Match>();
    for ((_, m) in matches.entries()) {
      if (Principal.equal(m.userId1, userId) or Principal.equal(m.userId2, userId)) {
        result.add(m);
      };
    };
    result.toArray();
  };

  public func matchExists(matches : MatchMap, userId1 : Common.UserId, userId2 : Common.UserId) : Bool {
    for ((_, m) in matches.entries()) {
      if (
        (Principal.equal(m.userId1, userId1) and Principal.equal(m.userId2, userId2)) or
        (Principal.equal(m.userId1, userId2) and Principal.equal(m.userId2, userId1))
      ) {
        return true;
      };
    };
    false;
  };

  public func sendMessage(
    messages : MessageMap,
    id : Common.ItemId,
    matchId : Common.ItemId,
    senderUserId : Common.UserId,
    text : Text,
    timestamp : Common.Timestamp,
  ) : Types.Message {
    let msg : Types.Message = { id; matchId; senderUserId; text; timestamp };
    messages.add(id, msg);
    msg;
  };

  public func getMatchMessages(messages : MessageMap, matchId : Common.ItemId) : [Types.Message] {
    let result = List.empty<Types.Message>();
    for ((_, m) in messages.entries()) {
      if (m.matchId == matchId) {
        result.add(m);
      };
    };
    let arr = result.toArray();
    arr.sort(func(a : Types.Message, b : Types.Message) : { #less; #equal; #greater } {
      Int.compare(a.timestamp, b.timestamp)
    });
  };
};
