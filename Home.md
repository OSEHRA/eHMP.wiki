These pages will contain information to assist in understanding and deploying eHMP.

eHMP Code Drops and their approximate release dates and version dates
---------------------------------------------------------------------
| Repo Version Tag | eHMP Version | Date Complied | URL                        | Notes |
| ---------------- | ------------ | ------------- | -------------------------- | ----- |
| 1.0              | unknown      | unknown       | http://code.osehra.org/journal/journal/view/278 ||
| 1.2              | 1.2.unknown  | After 6/2016  | https://github.com/KRMAssociatesInc/eHMP ||
| 2.0m1            | 2.0.unknown  | unknown       | http://code.osehra.org/journal/journal/view/791 | MedicaSoft Release that works on Windows |
| 2.0m2            | 2.0.rc204    | 7/2016        | http://code.osehra.org/journal/journal/view/758  ||
| 2.0m3            | 2.0.rc216    | 11/2016        | http://code.osehra.org/journal/journal/view/784 | Currently deployable release |
| 2.0m4            | 2.X.0.unk    | unknown       | http://code.osehra.org/journal/journal/view/888 ||
| 2.1m1            | 2.X.0.131056 | 3/2017        | http://code.osehra.org/journal/journal/view/972 ||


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

In a production setting, the "mocks" machine will really only host SOLR, and PJDS and JDS will be deployed to separate machines.

List of eHMP Machines actually deployed in the VA
-------------------------------------------------
All machines run RHEL 6.7.

| Machine Config (RAM/HDD (GB)/CPUs)| Machine Use |
| -------------- | ------------- |
| 16/130/8       | EHMP-UI Apache Proxy Services to RDK (known in the code as the Load Balancer or Proxy)|
| 16/130/4       | EHMP-UI ADK |
| 16/130/8       | RDK 1       |
| 16/130/8       | RDK 2       |
| 20/850/12      | vxSync      |
| 16/1000/8      | JDS         |
| 16/500/8       | pJDS        |
| 16/1000/8      | Solr        |
| 16/500/8       | Auditing (Elasticsearch and Kabana) |
| 16/300/8       | Mointoring (ditto) |
| 16/130/8       | CDS Invocation |
| 16/130/8       | CDS Dashboard |
| 16/200/8       | CDS OpenCDS |
| 16/500/8       | CDS MongoDB |
| 16/500/8       | jBPM on Oracle |




List of ports and communication directions
------------------------------------------
? means I am not sure if the specific end point is correct (I = Sam Habiel).

| Machine Name   | Ports           | Endpoints        |
| -------------- | --------------- | ---------------- |
| vista-panorama | 9210            | Public (RPC Broker) |
| vista-kodak    | 9210            | ditto            |
| mocks          | Solr: 8983, 2181; hdr, mvi vhic: 8896; jmeadows, pgd ssoi, vler: 80; vix: 8099| rdk?, vxsync |
| jds            | 9080, 9082      | rdk?, vxsync      |
| jbpm           | 8080, 1521      | rdk, vxsync       |
| vxsync         | 5000, 8080, 9000, 9090 | rdk (incoming), all others execpt ehmp-ui (outgoing)|
| rdk            | 7777, 8888, 9999 | ehmp-ui (incoming), all others (outgoing) |
| ehmp-ui        | 80, 443         | Public UI Endpoint (80 isn't configured properly) |

List of Users
-------------

## Proxy Users
The single user below is how the eHMP GUI talks to VistA. It uses the proxy user to impersonate other users inside of the system. The Proxy User concept came from KAJEE, and didn't originate with eHMP.

| User Name      | Access Code     | Verify Code       |
| -------------- | --------------- | ----------------- |
| PROXY,EHMP     | EP1234          | EP1234!!          |

## Published Users
The following users have been tested to run on VistA instance. Most of them work on eHMP as well.

| User Name      | Access Code     | Verify Code       |
| -------------- | --------------- | ----------------- |
| XIU,MARGARET   | MX1234          | MX1234!!          |
| DAY,MICHAEL    | MD1234          | MD1234!!          |
| KEELEY,TRACY   | TK1234          | TK1234!!          |
| KHAN,VIHAAN    | VK1234          | VK1234!!          |
| USER,PANORAMA  | PU1234          | PU1234!!          |
| PCMM,FOUR      | PUT1234         | PUT1234!!         |
| PROVIDER,EIGHT | PR12345         | PR12345!!         |
| VEHU,TEN       | 10VEHU          | VEHU10            |
| PHARMACIST,EIGHT|PHA1234         | PHA1234!!         |
| TDNURSE,ONE    | 1TDNURSE        | TDNURSE1          |
| USER,FMQL      | QLFM1234        | QLFM1234!!        |
