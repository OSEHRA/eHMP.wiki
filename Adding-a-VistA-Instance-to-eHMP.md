These instructions come from the eHMP documentation. I am pretty sure they are incomplete--as they only cover how to do it for vxsync. I think you have to do it for rdk too. I will add that part later when I figure out how to do it.

# Adding a host to vxsync
1. To worker_config.json, add a new host like this:
```
<<vista_site_hash>> = { 
  name: "name",
  host: "host ip",
  mockHost: "127.0.0.1",
  port: vista xwb rpc port number,
  accessCode: proxy user access code (in example system, it's ep1234),
  verifyCode: proxy user verify code (in example system, it's ep1234!!),
  localIP: "127.0.0.1",
  stationNumber: vista station number,
  localAddress: "localhost",
  connectTimeout: <appropriate value based on other configs>,
  sendTimeout: <ditto>
  }
```

2. Add VistA to blacklist
3. Add VistA to primary handler profiles
4. Add VistA to beanstalk job types
5. Copy /opt/vxsync/poller_host.sh from an existing one, and add one, and change the port number to the next available port.
6. Run validate_config.sh
7. Add new poller_host to /etc/bluepill/vxsync.pill
8. Stop vxsync
9. Make sure worker_config is correct by running validate_config.sh again. Ignore osync and RDK missing vista sites in config.
10. Start vxsync
11. Initialize one time data sync (ODS) by running http://localhost:8088/data/doLoad?sites=<vista_site_hash>

