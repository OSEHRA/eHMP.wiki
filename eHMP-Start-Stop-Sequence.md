# Stop (in this order)
* apache/ehmp-ui: `service httpd stop`
* rdk: `stop rdk`
* vxsync:
```
stop vxsync_client
stop soap_handler
stop osync
stop beanstalk_client
```
* solr: `service solr stop`
* JDS: `service cache stop`

# Start (in this order)
* JDS: `service cache start`
* Solr: `service solr start`
* vxsync:
```
start vxsync_client
start soap_handler
start osync
start beanstalk_client
```
* rdk: `start rdk`
* apache: `service httpd start`
