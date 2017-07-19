List of VistA Patches for eHMP 1.2 and 2.0
------------------------------------------

| eHMP Version | Patch Name | Patch File | Patch Type | Patch Location |
| ------------ | ---------- | ---------- | ---------- | -------------- |
| 1.2 (prereq) | HMP PREREQUISITE BUNDLE 2.0 v2.9 | HMP_PREREQ_BUNDLE_2-0.KID	| MultiBuild | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP_PREREQ_BUNDLE_2-0.KID|
| 1.2 (main)   | HMP 2.0    | HMP_2-0.KIDs | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP_2-0.KIDs |
| 1.2 (maint)  | HMP*2.0*1  | HMP-2_SEQ-1_PAT-1.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-1_PAT-1.KIDS |
| 1.2 (maint)  | HMP*2.0*6  | HMP-2_SEQ-4_PAT-6.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-4_PAT-6.KIDS |
| 2.0 (main)   | HMP_MULTIBUILD*2.0*2 | HMP_MULTIBUILD_2-0_P02.KID | MultiBuild | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP_MULTIBUILD_2-0_P02.KID |
| 2.0 (maint)  | HMP*2.0*8  | HMP-2_SEQ-7_PAT-8.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-7_PAT-8.KIDS |
| 2.0 (maint)  | HMP*2.0*3  | HMP-2_SEQ-9_PAT-3.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-9_PAT-3.KIDS |

Components of Multibuilds

| MultiBuild | Component Patches |
| ---------- | ----------------- |
| HMP_PREREQ_BUNDLE_2-0.KID  | MD*1.0*38, OR*3.0*390, PSB*3.0*79, TIU*1.0*106, GMRC*3.0*80, USR*1.0*37, TIU*1.0*298 |
| HMP_MULTIBUILD_2-0_P02.KID | DG*5.3*921, MC*2.3*47, GMRV*5.0*32, PSB*3.0*95, PSS*1.0*197, OR*3.0*421, HMP*2.0*2 |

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

## Menus and Security Keys

* Context: HMP UI CONTEXT
* Key: Only one: HMPADMIN to access menu HMPMGR.

# Adding a host to vxsync
These instructions come from the eHMP documentation. I am pretty sure they are incomplete--as they only cover how to do it for vxsync. I think you have to do it for rdk too. I will add that part later when I figure out how to do it.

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

