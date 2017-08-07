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

A few more pieces of information that you need to obtain and note down: Your site name
and station number, using this code:
```
VXVISTA15.0>W $$SITE^VASITE()
1^VXVISTA.ORG^100
```
The site (second piece) is VXVISTA.ORG, and the station number is 100 (third
piece).

You also need to know your ip address and port number for the New Style RPC
broker (the one that CPRS uses). If you have your network segmented, make sure
to get the correct ip address from which VistA can be accessed from each segment.

Last, decide on which active user will be the 'Access Control Coordinator' for your
VistA instance. In eHMP, you have to manually create a single user in Persistent
JDS in order for you to be able to connect. You need the name and internal
number of that user (also known as the DUZ of the user).

By this point, you should have the following pieces of information obtained
and ready to use:

 * Site Hash (aka HMP SYSTEM NAME)
 * eHMP Proxy User Access Code
 * eHMP Proxy User Verify Code
 * Station Number
 * Site Name
 * VistA instance IP address
 * VistA instance RPC New Style Broker Port
 * DUZ of an active user to use as the 'Access Control Coordinator'.

FYI: One more item to keep in mind--there is a menu to check the HMP sync
status of patients and various other statistics. It's [HMPMGR] and is protected
by security key `HMPADMIN`.


## Add the VistA instance to RDK
Once you have your VistA instance configured and ready, it's time to add it to
the RDK.

Before adding a VistA instance, make sure you can access the RPC broker port.
I typically use netcat for that.

```
echo -e '[XWB]10304\012TCPConnect5001010.6.17.95f00010f0024ISF-FORTW.vha.med.va.govf\004[XWB]10304\005#BYE#\004' | nc 172.16.4.1 9999
```

You should see the VistA instance sending "accept#BYE#", starting and then
terminating the connection.

Go to `/opt/rdk/config` and edit the following 4 files. The edits are identical
for each file:

 * `activity_handler-1.json`
 * `rdk-fetch-server-config-1.json`
 * `rdk-pick-list-server-config-1.json`
 * `rdk-write-server-config-1.json`

There is a `"vistaSites"` object in each of these JSON files. You need to edit
that to add your new VistA instance, by adding this (*MAKE SURE TO ADD COMMAS
IN THE RIGHT PLACES TO CREATE WELL-FORMED JSON*).

```
        "FA5A": {
            "division": [{
                "id": "100",
                "name": "VXVISTA.ORG"
            }],
            "host": "172.16.4.1",
            "localIP": "127.0.0.1",
            "localAddress": "localhost",
            "port": 9999,
            "production": false,
            "accessCode": "EP1234",
            "verifyCode": "eP1234!!",
            "infoButtonOid": "1.3.6.1.4.1.3768",
            "abbreviation": "VXV"
         }
```

Here's an annotated version (not for copying).
```
        ,
        "FA5A": {                       // Site Hash
            "division": [{
                "id": "100",            // Station Number
                "name": "VXVISTA.ORG"   // Station Name
            }],
            "host": "172.16.4.1",       // IP Address of VistA system
            "localIP": "127.0.0.1",
            "localAddress": "localhost",
            "port": 9999,               // RPC Port 
            "production": false,
            "accessCode": "EP1234",     // HMP Proxy User Access Code
            "verifyCode": "eP1234!!",   // HMP Proxy User Verify Code
            "infoButtonOid": "1.3.6.1.4.1.3768",
            "abbreviation": "VXV"       // Can put anything here.
         }
```

In addition, in `rdk-pick-list-server-config-1.json`, you need to add a
boilerplate section for your VistA instace in the `"refreshInterval"` object.

```
        "FA5A":{
            "allergies-symptoms":"3",
            "vitals":"3",
            "medication-schedules":"3",
            "pki-enabled":"3",
            "printer-devices":"3",
            "lab-order-specimens":"3",
            "providers":"3"
        },
```

After you are done with the edits, validate that the JSON files are well formed.
I use a python module called `json.tool` for this. If it prints the file in a
pretty format, it means it's fine. If not, then you need to fix the error. Most
of the time you will forget a comma or add an extra comma. (NB: < is to redirect
stdin to the tool).

```
< activity_handler-1.json python -m json.tool
< rdk-fetch-server-config-1.json python -m json.tool
< rdk-write-server-config-1.json python -m json.tool
< rdk-pick-list-server-config-1.json python -m json.tool
```

After you are done with this, your next step is to restart the rdk server. You
can do that as root/or sudo:

```
[vagrant@rdk-sam-master config]$ sudo su
[root@rdk-sam-master config]# cd /etc/init
[root@rdk-sam-master init]# ls
[root@rdk-sam-master init]# stop activity_handler
activity_handler stop/waiting
[root@rdk-sam-master init]# stop fetch_server
fetch_server stop/waiting
[root@rdk-sam-master init]# stop pick_list
pick_list stop/waiting
[root@rdk-sam-master init]# stop write_back
write_back stop/waiting
[root@rdk-sam-master init]# start activity_handler
activity_handler start/running, process 15691
[root@rdk-sam-master init]# start fetch_server
fetch_server start/running, process 15714
[root@rdk-sam-master init]# start pick_list
pick_list start/running, process 15736
[root@rdk-sam-master init]# start write_back
write_back start/running, process 15758
```

After that, verify that the services started successfully. You should see 4
processes.
```
[root@rdk-sam-master init]# ps -fCnode
UID        PID  PPID  C STIME TTY          TIME CMD
root     15702     1 11 12:00 ?        00:00:06 /usr/local/bin/node bin/rdk-activity-handler.js --config /opt/rdk/config/activity_handler-1.json
root     15725     1 27 12:00 ?        00:00:14 /usr/local/bin/node bin/rdk-fetch-server.js --port 8888 --config /opt/rdk/config/rdk-fetch-server-config
root     15747     1 24 12:00 ?        00:00:11 /usr/local/bin/node bin/rdk-pick-list-server.js --port 7777 --config /opt/rdk/config/rdk-pick-list-serve
root     15769     1 25 12:00 ?        00:00:11 /usr/local/bin/node bin/rdk-write-server.js --port 9999 --config /opt/rdk/config/rdk-write-server-config
```

If you now open the home page for eHMP, you will see the new VistA instance
as one you can log into. At this point, you are talking to your new VistA.
However, if you try to log-in, you will get this error message:

```
Unable to login due to server error. Status code: 500
```

If you dig into the browser's console (press F12), you will see that the full
error message is more like this:

```
"There was an error trying to regenerate an express session for a new user"
```

This is due to the fact that the user does not exist in Persistent JDS yet.
eHMP did the unfortunate thing of creating their own permissions system outside
of VistA, including a permissions store. This is what we need to add to be able
to log-in.

Remember that user from the previous section whose DUZ we got? We need to add
that user as the "Access Control Coordinator".

Create a file called user.json, looking like this:
```
{
    "firstname": "GENERIC", 
    "lastname": "ZDSSCAC", 
    "permissionSet": {
        "val": [
            "read-access", 
            "standard-doctor", 
            "acc"
        ]
    }, 
    "status": "active",
    "uid": "urn:va:user:FA5A:75"
}
```

MAKE SURE TO REPLACE THE FOLLOWING with the correct values.
 * firstname
 * lastname
 * uid (4th : piece is site hash; and 5th : piece is user DUZ).

Validate that you have valid JSON using `python -m json.tool`.

Now, you need to put it into the JSON Data Store using the HTTP put verb:

```
curl -i -X PUT -H "Content-Type: application/json" -d @user.json 'http://172.16.2.110:9080/ehmpusers/urn:va:user:FA5A:75'
```

MAKE SURE TO REPLACE the last piece of the URL with the correct UID that you
put into the JSON file. Curl's reply should look like this:

```
HTTP/1.1 201 Created
Date: Mon, 07 Aug 2017 16:31:31 GMT
Location: http://172.16.2.110:9080/ehmpusers/urn:va:user:FA5A:75
Content-Type: application/json
Access-Control-Allow-Origin: *
Content-Length: 0
```

You may now log into eHMP. You cannot view patients yet, but you can search for
patients and give access to other users.


## Adding a VistA Instance to vx-Sync
Setting up a VistA instance in vx-sync is actually harder than the RDK. Here's a
summary to get us an idea of what we have to do:

1. There are two copies of the worker_config.json, one in /opt/vxsync_client; 
and in /opt/vxsync_vista. You need to make the changes to both of them--or just
one and copy it over. You need to do the following:
  * Add a VistA instance to vxsync.vistaSites
  * Add a subscribe-request array entry for that VistA instance to vxsync.handlerProfiles.primary
  * Add a subscribe-request entry as a empty object to vxsync.beanstalk.jobTypes
  * Add data-poller and subscript-request array entries to vxsync['error-processing'].profiles['catastrophic-recovery'].jobTypes
2. Create a pollerHost-{site-hash}.sh file.
3. Add the new poller host to /etc/bluepill/vxsync_vista.pill.
4. Re-start vxSync.
5. Start Operational Data Sync (ODS)
6. Wait until this finishes.

A few notes for interpreting the following examples:

 * Make sure to test connectivity to VistA like we did with the RDK with
   netcat. It doesn't help if the configuration is perfect but you can't
   connect to VistA.
 * JSON files are easy to get wrong when hand-editing them. Make sure you use
   python -m json.tool to check the syntax.
 * All the examples below use 'FA5A' for the site hash, since this was the
   system name we are using for the documentation. Make sure that when copying
   the examples to change FA5A to the correct hash. Access/Verify codes, IP
   addresses, ports, and Station Number for VistA also need to be modified.

### Step 1: worker_config.json changes
In /opt/vxsync_vista, edit worker_config.json and make the following changes:

Add a VistA instance to vxsync.vistaSites:
```
        "FA5A": {
          "name": "VXVISTA.ORG",
          "host": "172.16.3.1",
          "port": 9999,
          "accessCode": "EP1234",
          "verifyCode": "eP1234!!",
          "localIP": "127.0.0.1",
          "stationNumber": "100",
          "localAddress": "localhost",
          "connectTimeout": 3000,
          "sendTimeout": 20000
      }
```

In vxsync.handlerProfiles.primary, add a subscribe request for this VistA
Instance (example below shows other VistAs along with ours):
```
    "handlerProfiles": {
      "profileCollection": {
        "default": "all",
        "error": [
          "error-request"
        ],
        "primary": [
          "vista-C877-subscribe-request",
          "vista-9E7A-subscribe-request",
          "vista-FA5A-subscribe-request",
          "enterprise-sync-request",
          "vista-operational-subscribe-request"
        ],
```

In vxsync.beanstalk.jobTypes, add the subscribe request as an empty object:
```
        "vista-C877-subscribe-request": {
        },
        "vista-9E7A-subscribe-request": {
        },
        "vista-FA5A-subscribe-request": {
        },

```

In vxsync['error-processing'].profiles['catastrophic-recovery'].jobTypes, add
data-poller and subscribe-request to the jobTypes array:
```
            "vista-C877-data-poller",
            "vista-9E7A-data-poller",
            "vista-FA5A-data-poller",
            "vista-C877-subscribe-request",
            "vista-9E7A-subscribe-request",
            "vista-FA5A-subscribe-request",

```

Once you are done, verify that your file is sane by passing it through python -m
json.tool. If it's fine, copy it over to /opt/vxsync_client/worker_config.json

### Step 2: pollerHost.js file
Back in /opt/vxsync_vista/, create a pollerHost file for your new VistA. Follow
this example, replacing the site hash as necessary: file: pollerHost-FA5A.sh
```
VXSYNC_LOG_SUFFIX=pollerHost-FA5A node pollerHost.js --site FA5A > /var/log/vxsync/pollerHost-FA5A.log
```

### Step 3: /etc/bluepill/vxsync_vista.pill
Add this section to the file before the last end (it's Ruby syntax).
```
    app.process("pollerHost-FA5A") do |process|
        process.working_dir = "/opt/vxsync_vista" 
        process.pid_file = "/var/log/vxsync/bluepill/pollerHost-FA5A_pid_file.pid"
        process.daemonize = true
        process.start_command = "sh ./pollerHost-FA5A.sh"
        process.stdout = "/var/log/vxsync/bluepill/pollerHost-FA5A_stdout.log"
        process.stderr = "/var/log/vxsync/bluepill/pollerHost-FA5A_stderr.log"
        process.stop_command = "kill -QUIT {{PID}}"
        process.uid = 'root'
        process.gid = 'root'
        process.start_grace_time 30.seconds
        process.stop_grace_time 30.seconds
        process.restart_grace_time 60.seconds
    end
```

Make sure you didn't screw up by checking the syntax:
```
/opt/chef/embedded/bin/ruby -c /etc/bluepill/vxsync_vista.pill
```

### Step 4: Re-start vx-sync
You need to stop a bunch of services and then start them again:
```
[vagrant@vxsync-sam-master init]$ sudo su -
[root@vxsync-sam-master ~]# cd /etc/init
[root@vxsync-sam-master init]# stop asu_server
stopasu_server stop/waiting
[root@vxsync-sam-master init]# stop beanstalk_client
beanstalk_client stop/waiting
[root@vxsync-sam-master init]# stop beanstalk_vista
beanstalk_vista stop/waiting
[root@vxsync-sam-master init]# stop osync
osync stop/waiting
[root@vxsync-sam-master init]# stop soad_handler
stop: Unknown job: soad_handler
[root@vxsync-sam-master init]# stop soap_handler
soap_handler stop/waiting
[root@vxsync-sam-master init]# stop vxsync_client
vxsync_client stop/waiting
[root@vxsync-sam-master init]# stop vxsync_vista
vxsync_vista stop/waiting

[root@vxsync-sam-master init]# start asu_server
asu_server start/running, process 21610
[root@vxsync-sam-master init]# start beanstalk_client
beanstalk_client start/running, process 21659
[root@vxsync-sam-master init]# start beanstalk_vista
beanstalk_vista start/running, process 21682
[root@vxsync-sam-master init]# start osync
osync start/running, process 21710
[root@vxsync-sam-master init]# start soap_handler
soap_handler start/running, process 21780
[root@vxsync-sam-master init]# start vxsync_client
vxsync_client start/running, process 21837
[root@vxsync-sam-master init]# start vxsync_vista
vxsync_vista start/running, process 22633
```

Double check that everything started successfully. To check that everything
started correctly, ps of java should show 2 jobs; and ps of node should show
above 30 jobs:
```
[root@vxsync-sam-master init]# ps -fCjava --no-headers | wc -l
2
[root@vxsync-sam-master init]# ps -fCnode --no-headers | wc -l
35
```

### Step 5: Start Operational Data Sync
While editing all the files is hard, this is perhaps the hardest, as too many
things go wrong here: if there are any errors, in our configuration or installation,
they will show up here.

Start the load like this:
```
[vagrant@vxsync-sam-master init]$ curl -I http://localhost:8080/data/doLoad?sites=FA5A
HTTP/1.1 201 Created
X-Powered-By: Express
Date: Mon, 07 Aug 2017 19:17:58 GMT
Connection: keep-alive
```

Then check the JDS server, like this, to see if the load completed:
```
[vagrant@vxsync-sam-master init]$ curl http://172.16.2.110:9080/statusod/FA5A
```
Initially, you will get a reply like this:
```
{"inProgress":{"sourceMetaStamp":{"FA5A":{"domainMetaStamp":{"asu-class":{"domain":"asu-class","itemCount":116,"stampTime":20170807153419,"storedCount":116,"syncCompleted":true},"asu-rule":{"domain":"asu-rule","itemCount":114,"stampTime":20170807153419,"storedCount":114,"syncCompleted":true},"doc-def":{"domain":"doc-def","itemCount":233,"stampTime":20170807153419,"storedCount":233,"syncCompleted":true},"immunization":{"domain":"immunization","itemCount":66,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"labgroup":{"domain":"labgroup","itemCount":8,"stampTime":20170807153419,"storedCount":8,"syncCompleted":true},"labpanel":{"domain":"labpanel","itemCount":74,"stampTime":20170807153419,"storedCount":74,"syncCompleted":true},"location":{"domain":"location","itemCount":7,"stampTime":20170807153419,"storedCount":7,"syncCompleted":true},"orderable":{"domain":"orderable","itemCount":6756,"stampTime":20170807153419,"storedCount":105,"syncCompleted":false},"pt-select":{"domain":"pt-select","itemCount":4,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"qo":{"domain":"qo","itemCount":156,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"route":{"domain":"route","itemCount":252,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"schedule":{"domain":"schedule","itemCount":39,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"user":{"domain":"user","itemCount":61,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"vital-category":{"domain":"vital-category","itemCount":7,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"vital-qualifier":{"domain":"vital-qualifier","itemCount":111,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false},"vital-type":{"domain":"vital-type","itemCount":22,"stampTime":20170807153419,"storedCount":0,"syncCompleted":false}},"stampTime":20170807153419}}}}[vagrant@vxsync-sam-master vxsync_vista]$ 
```

You want to wait until the main JSON Object is not "inProgress" but rather
"completedStamp." Once you reach that point, you will be ready to select
patients in eHMP.

```
{"completedStamp":{"sourceMetaStamp":{"FA5A":{"domainMetaStamp":{"asu-class":{"domain":"asu-class","itemCount":116,"stampTime":20170807153419,"storedCount":116,"syncCompleted":true},"asu-rule":{"domain":"asu-rule","itemCount":114,"stampTime":20170807153419,"storedCount":114,"syncCompleted":true},"doc-def":{"domain":"doc-def","itemCount":233,"stampTime":20170807153419,"storedCount":233,"syncCompleted":true},"immunization":{"domain":"immunization","itemCount":66,"stampTime":20170807153419,"storedCount":66,"syncCompleted":true},"labgroup":{"domain":"labgroup","itemCount":8,"stampTime":20170807153419,"storedCount":8,"syncCompleted":true},"labpanel":{"domain":"labpanel","itemCount":74,"stampTime":20170807153419,"storedCount":74,"syncCompleted":true},"location":{"domain":"location","itemCount":7,"stampTime":20170807153419,"storedCount":7,"syncCompleted":true},"orderable":{"domain":"orderable","itemCount":6756,"stampTime":20170807153419,"storedCount":6756,"syncCompleted":true},"pt-select":{"domain":"pt-select","itemCount":4,"stampTime":20170807153419,"storedCount":4,"syncCompleted":true},"qo":{"domain":"qo","itemCount":156,"stampTime":20170807153419,"storedCount":156,"syncCompleted":true},"route":{"domain":"route","itemCount":252,"stampTime":20170807153419,"storedCount":252,"syncCompleted":true},"schedule":{"domain":"schedule","itemCount":39,"stampTime":20170807153419,"storedCount":39,"syncCompleted":true},"user":{"domain":"user","itemCount":61,"stampTime":20170807153419,"storedCount":61,"syncCompleted":true},"vital-category":{"domain":"vital-category","itemCount":7,"stampTime":20170807153419,"storedCount":7,"syncCompleted":true},"vital-qualifier":{"domain":"vital-qualifier","itemCount":111,"stampTime":20170807153419,"storedCount":111,"syncCompleted":true},"vital-type":{"domain":"vital-type","itemCount":22,"stampTime":20170807153419,"storedCount":22,"syncCompleted":true}},"stampTime":20170807153419,"syncCompleteAsOf":20170807153648,"syncCompleted":true}}}}[vagrant@vxsync-sam-master vxsync_vista]$ 
```

In my experience, this sync is very fragile. If it fails to happen, you manually have to reset all systems involved and try again. Here's how to do the reset:

On vx-sync, say that you want to un-subscribe. I am not sure if this step does anything useful:
```
cd /opt/vxsync_vista/
node tools/rpc/rpc-unsubscribe-all.js --host 172.16.3.1 --port 9999 --accessCode EP1234 --verifyCode 'eP1234!!'
```

Go to the JDS server, go into M, and run D FULLRSET^VPRJ.

On VistA, using Fileman, go to HMP Subscription (#800000), and delete `LAST UPDATE` and 
`OPERATION DATA` fields.

Go through the ODS process again. It's VERY finicky. Eventually it will work.
