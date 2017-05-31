These pages will contain information to assist in understanding and deploying eHMP.

List of minimum eHMP Machines
-----------------------------

| Machine Name  | Hosted Services | Purpose  | Unredacted Demo IP Address |
| ------------- | ------------- | ---------- | -------------------------- |
| vista-panorama| VistA       | VistA Instance | 172.16.2.101 |
| vista-kodak   | VistA         | VistA Instance | 10.2.2.102 |
| mocks         | vix, hdr, mvi, vhic, jmeadows, pgd, ssoi, vler, solr | Provides Solr + Mocks Services | 172.16.4.205 |
| jds           | PJDS, JDS     | Provides Permissions JDS and regular JDS services | 172.16.2.110 |
| jbpm          | BPM           | Provides workflow configuration services | 172.16.4.208 |
| vxsync        | vxsync        | Pulls all data together for uniform presentation | 172.16.3.6 |
| rdk           | rdk           | Web Services implementation for the ehmp-ui | 172.16.4.105 |
| ehmp-ui       | webserver, adk, proxy | Provides UI; Serves assets; redirects calls to /resource/xxx to rdk | 172.16.4.150 |
