import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Types "../types/events";
import Common "../types/common";

module {
  public type EventMap = Map.Map<Common.ItemId, Types.Event>;
  public type RsvpMap = Map.Map<Common.ItemId, Set.Set<Common.UserId>>;

  public func createEvent(
    events : EventMap,
    id : Common.ItemId,
    title : Text,
    description : Text,
    date : Text,
    time : Text,
    location : Text,
    organizer : Common.UserId,
    capacity : Nat,
    eventType : Types.EventType,
    createdAt : Common.Timestamp,
  ) : Types.Event {
    let event : Types.Event = {
      id;
      title;
      description;
      date;
      time;
      location;
      organizer;
      capacity;
      attendeeCount = 0;
      eventType;
      createdAt;
    };
    events.add(id, event);
    event;
  };

  public func getEvent(events : EventMap, id : Common.ItemId) : ?Types.Event {
    events.get(id);
  };

  public func getAllEvents(events : EventMap) : [Types.Event] {
    let all = events.values().toArray();
    all.sort(func(a, b) = Text.compare(a.date, b.date));
  };

  // Returns true if newly RSVP'd (false if already done)
  public func rsvpEvent(
    events : EventMap,
    rsvps : RsvpMap,
    eventId : Common.ItemId,
    userId : Common.UserId,
  ) : Bool {
    switch (events.get(eventId)) {
      case null false;
      case (?event) {
        let attendees : Set.Set<Common.UserId> = switch (rsvps.get(eventId)) {
          case null Set.empty();
          case (?s) s;
        };
        if (attendees.contains(userId)) {
          false; // already RSVP'd
        } else {
          attendees.add(userId);
          rsvps.add(eventId, attendees);
          // increment attendeeCount
          events.add(eventId, { event with attendeeCount = event.attendeeCount + 1 });
          true;
        };
      };
    };
  };

  // Returns true if the user had RSVP'd (marking as attended)
  public func attendEvent(
    _events : EventMap,
    rsvps : RsvpMap,
    eventId : Common.ItemId,
    userId : Common.UserId,
  ) : Bool {
    switch (rsvps.get(eventId)) {
      case null false;
      case (?attendees) {
        attendees.contains(userId);
      };
    };
  };

  public func getUserRsvps(events : EventMap, rsvps : RsvpMap, userId : Common.UserId) : [Types.Event] {
    let result = List.empty<Types.Event>();
    for ((eventId, attendees) in rsvps.entries()) {
      if (attendees.contains(userId)) {
        switch (events.get(eventId)) {
          case (?event) result.add(event);
          case null {};
        };
      };
    };
    result.toArray();
  };
};
