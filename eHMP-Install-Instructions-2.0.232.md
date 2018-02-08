# Install Introduction
This install guide is for version 2.0.232 of eHMP; make sure that's the version you are using. There is [another install guide for 2.0m3](eHMP-Install-Instructions-2.0m3)

You must do this either on Linux or MacOS. Do not use Windows! Known to work on macOS El-Capitain, Centos 6.9 and Centos 7.3-7.4. Does not work on Fedora due to its use of dnf instead of yum which Chef doesn't support yet.


# Preparatory Steps
* If you are on CentOS, for VirtualBox to compile the native modules, update the kernel using `yum update -y` and reboot.
* Install Chef-DK 0.18.30 (https://downloads.chef.io/chefdk/stable/0.18.30). OTHER VERSIONS MAY NOT WORK. (Direct link for RHEL/CentOS 7: https://packages.chef.io/files/stable/chefdk/0.18.30/el/7/chefdk-0.18.30-1.el7.x86_64.rpm).
* Install latest VirtualBox and Vagrant. Latest versions should be okay. Google around to see how to install it on CentOS/RHEL. Installation is pretty straight forward for macOS. Installing Vagrant rpm is straightforward. Follow this guide to install VirtualBox on Centos 7: https://wiki.centos.org/HowTos/Virtualization/VirtualBox. In my testing, I installed VirtualBox 5.1. Pay attention to any warnings about compiling the kernel module. You need to resolve them before moving forward. If you do not, either VirtualBox won't work; or you won't be able to generate network interfaces and the chef-client will seem like it's hanging.
* Download http://nexus.osehra.org:8081/nexus/content/repositories/filerepo/vistacore/workspace-setup/stripped-chefdk-config/0.1.0/stripped-chefdk-config-0.1.0.zip.
* Download the eHMP operational branch (https://github.com/OSEHRA-Sandbox/eHMP/archive/eHMP_2.0.232_operational_branch.zip)
* Make directory under home called "~/Projects/vistacore"
* Unzip the eHMP operational branch into ~/Projects/vistacore. Once you do that, you will need to move all the contents of the folder "eHMP-eHMP_2.0.232_operational_branch" into ~/Projects/vistacore. The folders you should have are "adk  backbone-fetch-cache  cds  chef-repo  ehmp  ehmp-ui  jds-filter etc...".
* Unzip stripped-chefdk-config-0.1.0.zip into ~/Projects/vistacore -> will create a directory called .chef.
* Replace the `knife.rb` file in `~/Projects/vistacore/.chef` with one that looks like this:

```
current_dir = File.dirname(__FILE__)
log_level                :info
log_location             STDOUT
node_name                "deploy"
client_key               "#{current_dir}/deploy.pem"
ssl_verify_mode          :verify_none 
cache_type               'BasicFile'
cache_options( :path => "#{ENV['HOME']}/chef-repo/.chef/checksums" )
local_mode               true
cookbook_path           [
  "#{ENV["HOME"]}/Projects/vistacore/chef-repo/project_cookbooks",
  "#{ENV["HOME"]}/Projects/vistacore/chef-repo/wrapper_cookbooks",
  "#{ENV["HOME"]}/Projects/vistacore/chef-repo/third_party_cookbooks",
  "#{ENV["HOME"]}/Projects/vistacore/chef-repo/machine_cookbooks"
]
```

* cd into ~/Projects/vistacore
* Fix `sudo` invocation to include $HOME. Using `sudo visudo`, comment out the line that contains `always_set_home`; and comment in the line that says `env_keep += "HOME"`.
* Run `sudo chef-client -o workstation --config ~/Projects/vistacore/.chef/knife.rb`.

# Deploying each VM
There are seven (7) VMs to be deployed:

* vista-kodak
* vista-panorama
* JDS
* mocks/SOLR
* vxsync
* rdk
* ehmp-ui

The VMs need to be deployed in four phases. Each phase needs to be done in a new terminal.
## Phase 0
Due to this bug: https://github.com/chef/chef-provisioning-vagrant/issues/39, you will need to run this command first:
```
cd ~/Projects/vistacore/ehmp/product
source ../infrastructure/set.env.sh
vagrant box add ehmp-centos-6.9 http://nexus.osehra.org:8081/nexus/content/repositories/filerepo/third-party/program/opscode/centos/6.9/centos-6.9.box
```
On CentOS/RHEL, the first sudo chef-client command locks up some scripts as root. You need to remove them (and also remove the gems chef installed on its own; we don't want those).

```
sudo rm -r ../../.chef/local-mode-cache
sudo rm -r ~/.chefdk
```

For the same reason, do this:
```
sudo chown -R $USER:$USER ~/.npm
sudo chown -R $USER:$USER ~/Projects/vistacore/chef-repo/nodes
```

## Phase 1
The first two gradle commands may fail with `iptables-restore: unable to initialize table 'nat'`. If that happens, you need to start over by destroying the machine using `gradle destroyKodak` or `gradle destroyPanorama` and redeploy it. It's really annoying, yes, as these are the two longest deployments.

```
cd ~/Projects/vistacore/ehmp/product
source ../infrastructure/set.env.sh
gradle deployKodakDev
gradle deployPanoramaDev
gradle deployJDSDev
gradle deployMocksDev
cd production/vx-sync
npm install ~/Projects/vistacore/job-framework
npm install ~/Projects/vistacore/solr-smart-client
npm install ~/Projects/vistacore/vista-js
npm install ~/Projects/vistacore/jds-cache-api
cd ../..
gradle deployVXSyncDev
```

## Phase 2
```
cd ~/Projects/vistacore/rdk/product
source ../infrastructure/set.env.sh
cd production/rdk
npm install ~/Projects/vistacore/job-framework
npm install ~/Projects/vistacore/solr-smart-client
npm install ~/Projects/vistacore/vista-js
npm install ~/Projects/vistacore/jds-filter
cd ~/Projects/vistacore/aglio-olio-theme/aglio/
npm install
cd -
npm install ~/Projects/vistacore/aglio-olio-theme/aglio
cd ../..
gradle deployRdkDev
```

Sanity check: 
```
curl http://172.16.4.105:8888/resource/resourcedirectory
{"data":{"link":[{"title":"resource-directory","href":"/resource/resourcedirectory","rel":"vha.read"},{"title":"healthcheck-healthy","href":"/resource/healthcheck/healthy","rel":"vha.read"},{"title":"healthcheck-detail-html","href":"/resource/healthcheck/detail/html","rel":"vha.read"},{"title":"healthcheck-checks","href":"/resource/healthcheck/checks","rel":"vha.read"}
```

## Phase 3
Build ADK files
```
cd ~/Projects/vistacore/adk/product
source ../infrastructure/set.env.sh
sudo ln -s /usr/local/nodejs-binary-v6.10.2/bin/bower-installer /usr/local/bin/bower-installer
gradle build
```

## Phase 4
Deploy eHMP-UI

```
cd ~/Projects/vistacore/ehmp-ui/product
source ../infrastructure/set.env.sh
gradle deployehmp-uilocaldev
```
If you get error messages that indicate that variables.scss does not exist, back-up to the ADK, go into the production folder and run `grunt build` and check that you have everything building correctly. Once you verify that you have no errors, go the ehmp home folder, and copy the variables file:

```
cp ./adk/product/production/_assets/sass/_variables.scss ./ehmp-ui/product/production/assets/sass/variables.scss
```

## Finish
https://172.16.1.150/ will be the eHMP deployment location where you can log-in. Firefox doesn't display the backdrop image; only Chrome does. Use any of the published users below to log-in.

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


# Troubleshooting
There may be many changes probably required for you to fully build this. Here are some tips:

If you installed the latest version of softwares (Java, Gradle, etc.), you may need to adjust the set.env.sh files to point to the correct instances.

If you fail to deploy a machine, destroy it by running gradle destroy{machine name w/o dev}. So reversing `gradle deployjbpmdev` is done via `gradle destroyjbpm`.

To log into the created VMs, 
```
cd ~/Projects/vistacore/.chef/vms
vagrant ssh {machine name in this directory without .vm extension}
```

If everything built, to check that all subsystems are working, go to https://172.16.1.150/resource/healthcheck/detail/html.
