How to get VistA working on an installed eHMP instance
------------------------------------------------------
If you are here, you have already installed the eHMP software from
[the install instructions for eHMP](eHMP-Install-Instructions) or you are
trying to add a VistA to an exising eHMP instance.

There are five main steps to adding a VistA instance to eHMP:

 * Install the VistA Patches needed for eHMP
 * Obtain VistA information, add subscriptions, set-up context
 * Add the VistA instance to RDK
 * Add the VistA instance to vx-sync
 * Add the first Access Control Coordinator VistA user to pJDS.

## Install the VistA Patches needed for eHMP
Depending on which version of eHMP you have deployed, you will need to install
the 1.2 patch and the 2.0 patches. The patches and their locations are in the
table below.

### List of VistA Patches for eHMP 1.2 and 2.0

| eHMP Version | Patch Name | Patch File | Patch Type | Patch Location |
| ------------ | ---------- | ---------- | ---------- | -------------- |
| 1.2 (prereq) | HMP PREREQUISITE BUNDLE 2.0 v2.9 | HMP_PREREQ_BUNDLE_2-0.KID	| MultiBuild | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP_PREREQ_BUNDLE_2-0.KID|
| 1.2 (main)   | HMP 2.0    | HMP_2-0.KIDs | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP_2-0.KIDs |
| 1.2 (maint)  | HMP\*2.0\*1  | HMP-2_SEQ-1_PAT-1.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-1_PAT-1.KIDS |
| 1.2 (maint)  | HMP\*2.0\*6  | HMP-2_SEQ-4_PAT-6.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-4_PAT-6.KIDS |
| 2.0 (main)   | HMP_MULTIBUILD\*2.0\*2 | HMP_MULTIBUILD_2-0_P02.KID | MultiBuild | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP_MULTIBUILD_2-0_P02.KID |
| 2.0 (maint)  | HMP\*2.0\*8  | HMP-2_SEQ-7_PAT-8.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-7_PAT-8.KIDS |
| 2.0 (maint)  | HMP\*2.0\*3  | HMP-2_SEQ-9_PAT-3.KIDS | Single Build | http://foia-vista.osehra.org/Patches_By_Application/HMP-ENTERPRISE%20HEALTH%20MANAGEMENT%20PLATFORM/HMP-2_SEQ-9_PAT-3.KIDS |

### Components of Multibuilds

| MultiBuild | Component Patches |
| ---------- | ----------------- |
| HMP_PREREQ_BUNDLE_2-0.KID  | MD\*1.0\*38, OR\*3.0\*390, PSB\*3.0\*79, TIU\*1.0\*106, GMRC\*3.0\*80, USR\*1.0\*37, TIU\*1.0\*298 |
| HMP_MULTIBUILD_2-0_P02.KID | DG\*5.3\*921, MC\*2.3\*47, GMRV\*5.0\*32, PSB\*3.0\*95, PSS\*1.0\*197, OR\*3.0\*421, HMP\*2.0\*2 |

## Obtain VistA information, add subscriptions, set-up context
Each VistA system for eHMP is known by a 3-4 letter hash obtained using the
following algorithm:
```
W $$BASE^XLFUTL($$CRC16^XLFCRC($$KSP^XUPARAM("WHERE")),10,16)
```

When you install `HMP 2.0`, it automatically sets up this into a parameter
called `HMP SYSTEM NAME`. Here's an example of how to obtain it from 

```
VXVISTA15.0>S DUZ=1 D HOME^%ZIS,^XPARLIST

Select PARAMETER DEFINITION NAME: HMP SYSTEM NAME     Hashed System Name

Values for HMP SYSTEM NAME

Parameter                      Instance             Value
----------------------------------------------------------------------------
SYS: V15.VXVISTA.ORG           1                    FA5A

```

NOTE DOWN THE VALUE. That's the identifier that you will use to set-up RDK and
vx-sync.

Next, you need to set-up an access and verify code to the HMP PROXY account,
also created by patch `HMP 2.0`. 

```
VXVISTA15.0>D P^DI


MSC Fileman 22.2


Select OPTION: ENTER OR EDIT FILE ENTRIES  



Input to what File: NEW PERSON//          (79 entries)
EDIT WHICH FIELD: ALL// ACCESS CODE  Want to edit ACCESS CODE (Y/N)
THEN EDIT FIELD: VERIFY
     1   VERIFY CODE  Want to edit VERIFY CODE (Y/N)
     2   VERIFY CODE never expires  
CHOOSE 1-2: 1  Want to edit VERIFY CODE (Y/N)
THEN EDIT FIELD: VERIFY
     1   VERIFY CODE  Want to edit VERIFY CODE (Y/N)
     2   VERIFY CODE never expires  
CHOOSE 1-2: 2  VERIFY CODE never expires
THEN EDIT FIELD: 


Select NEW PERSON NAME: HMP,APPLICATION PROXY       PU    
Want to edit ACCESS CODE (Y/N): 
Want to edit VERIFY CODE (Y/N): 
VERIFY CODE never expires: Yes// 
```

*Make sure to set `VERIFY CODE never expires` to Yes*. The eHMP Proxy Account
is not interactive, so it cannot change its verify code if it expires. NOTE
DOWN the values you used, as you will need to add these to vx-sync and RDK. For
the purposes of these instructions, the access and verify codes are `EP1234`
and `eP1234!!` (case sensitive for vxVistA).

Next, you need to add a single entry to the HMP SUBSCRIPTION (#800000) file.
eHMP is designed so that a single VistA instance can be part of multiple HMP 
Instances. If you used followed the install instructions, the eHMP instance
name is `hmp-development-box`. If you are not use what it should be, look in
`/opt/vxsync_client/worker-config.json` for property `hmp.server.id`.

The last step is that any user that needs to access eHMP needs to have access
to the context `HMP UI CONTEXT`. Traditionally, this is done by adding this as
a secondary menu option--but you can add it as menu option in the menu tree and
then rebuild the menus so that users that have access to to the option will
have access to eHMP.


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

