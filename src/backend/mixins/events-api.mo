import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import EventTypes "../types/events";
import CoinTypes "../types/coins";
import Common "../types/common";
import EventsLib "../lib/events";
import CoinsLib "../lib/coins";
import UsersLib "../lib/users";

mixin (
  events : EventsLib.EventMap,
  rsvps : EventsLib.RsvpMap,
  users : UsersLib.UserMap,
  coinTxs : CoinsLib.CoinTxMap,
) {
  var _eventCounter : Nat = 0;

  public shared ({ caller }) func createEvent(
    title : Text,
    description : Text,
    date : Text,
    time : Text,
    location : Text,
    capacity : Nat,
    eventType : EventTypes.EventType,
  ) : async EventTypes.Event {
    let callerUser = switch (users.get(caller)) {
      case null Runtime.trap("User not registered");
      case (?u) u;
    };
    if (callerUser.role != #society) {
      Runtime.trap("Only society accounts can create events");
    };
    _eventCounter += 1;
    let id = "ev-" # caller.toText() # "-" # debug_show(_eventCounter);
    EventsLib.createEvent(events, id, title, description, date, time, location, caller, capacity, eventType, Time.now());
  };

  public query func getEvent(id : Common.ItemId) : async ?EventTypes.Event {
    EventsLib.getEvent(events, id);
  };

  public query func getAllEvents() : async [EventTypes.Event] {
    EventsLib.getAllEvents(events);
  };

  public shared ({ caller }) func rsvpEvent(eventId : Common.ItemId) : async Bool {
    let added = EventsLib.rsvpEvent(events, rsvps, eventId, caller);
    if (added) {
      _eventCounter += 1;
      let txId = "rsvp-" # eventId # "-" # caller.toText();
      let tx : CoinTypes.CoinTx = {
        id = txId;
        userId = caller;
        action = #rsvp;
        amount = 5;
        timestamp = Time.now();
        refId = eventId;
      };
      ignore CoinsLib.addCoinTx(coinTxs, users, tx);
    };
    added;
  };

  public shared ({ caller }) func attendEvent(eventId : Common.ItemId) : async Bool {
    // Caller must be society/admin to mark attendance; award coins to attendee
    let callerUser = switch (users.get(caller)) {
      case null Runtime.trap("Not registered");
      case (?u) u;
    };
    if (callerUser.role != #society) {
      Runtime.trap("Only society accounts can mark attendance");
    };
    // This marks the event as attended; for now caller marks themselves attended
    let found = EventsLib.attendEvent(events, rsvps, eventId, caller);
    if (found) {
      let txId = "att-" # eventId # "-" # caller.toText();
      let tx : CoinTypes.CoinTx = {
        id = txId;
        userId = caller;
        action = #attend;
        amount = 10;
        timestamp = Time.now();
        refId = eventId;
      };
      ignore CoinsLib.addCoinTx(coinTxs, users, tx);
    };
    found;
  };

  public query func getUserRsvps(userId : Common.UserId) : async [EventTypes.Event] {
    EventsLib.getUserRsvps(events, rsvps, userId);
  };
};
