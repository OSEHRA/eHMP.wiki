# Install Instructions
You must do this either on Linux or MacOS. Do not use Windows! Known to work on macOS El-Capatain and Centos 6.9.

* Install Chef-DK 0.18.30 (https://downloads.chef.io/chefdk/stable/0.18.30)
* Install latest VirtualBox and Vagrant
* Download https://store.vistacore.us/repositories/filerepo/vistacore/workspace-setup/stripped-chefdk-config/0.1.0/stripped-chefdk-config-0.1.0.zip.
* Download the eHMP operational branch (:todo url)
* Make directory under home called "~/Projects/vistacore"
* Unzip the eHMP operational branch into ~/Projects/vistacore
* Unzip the chefdk config into ~/Projects/vistacore -> will create a directory called .chef
* Add a knife.rb file in ~/Projects/vistacore/.chef that looks like this:

```
current_dir = File.dirname(__FILE__)
log_level                :info
log_location             STDOUT
node_name                "deploy"
client_key               "#{current_dir}/deploy.pem"
chef_server_url          "https://pantry.vistacore.us/organizations/vistacore"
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