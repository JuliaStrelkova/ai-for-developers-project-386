import "@typespec/http";

using Http;

@service(#{ title: "Call Booking API" })
namespace CallBooking;

model Health {
  status: "ok";
}

@tag("system")
@route("/api/health")
@get
op getHealth(): Health;
