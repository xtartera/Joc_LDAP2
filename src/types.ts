export enum LevelStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE'
}

export interface LevelData {
  id: number;
  title: string;
  description: string;
  task: string;
  initialCode: string;
  solution: string;
  hints: string[];
}

export const LEVELS: LevelData[] = [
  {
    id: 1,
    title: "Level 1: Netplan Configuration",
    description: "The primary network interface is down. You need to fix the Netplan configuration to restore connectivity.",
    task: "Set the IPv4 address to '192.168.100.10/24' and fix the indentation of the 'version' key.",
    initialCode: `network:
  ethernets:
    enp0s3:
      dhcp4: true
      addresses:
[]
  version: 2`,
    solution: "192.168.100.10/24",
    hints: [
      "Indentation matters in YAML. The 'version' key should be at the same level as 'ethernets'.",
      "Format: - 192.168.100.10/24"
    ]
  },
  {
    id: 2,
    title: "Level 2: LDAP User Entry",
    description: "A new sysadmin 'xavier' needs to be added to the LDAP directory. Complete the LDIF file structure.",
    task: "Reconstruct the LDIF file for user 'xavier' with dn, objectClass, cn, and sn.",
    initialCode: `dn: uid=xavier,ou=people,dc=recovery,dc=org
objectClass: inetOrgPerson
objectClass: posixAccount
cn: Xavier
sn: Tartera
uid: xavier
userPassword: {SSHA}hidden
loginShell: /bin/bash
uidNumber: 2001
gidNumber: 2001
homeDirectory: /home/xavier`,
    solution: "xavier",
    hints: ["Check the objectClass and cn values."]
  },
  {
    id: 3,
    title: "Level 3: SSSD Security Hardening",
    description: "The authentication service is using an insecure configuration for LDAP connections.",
    task: "Find and comment out the insecure line in sssd.conf: 'ldap_auth_disable_tls_never_use_in_production = true'",
    initialCode: `[sssd]
services = nss, pam, autofs
domains = default

[domain/default]
id_provider = ldap
auth_provider = ldap
ldap_uri = ldap://ldap.recovery.org
ldap_search_base = dc=recovery,dc=org
ldap_id_use_start_tls = true
ldap_auth_disable_tls_never_use_in_production = true
cache_credentials = true`,
    solution: "# ldap_auth_disable_tls_never_use_in_production = true",
    hints: ["In Linux config files, '#' is used for comments."]
  },
  {
    id: 4,
    title: "Level 4: Autofs Mapping",
    description: "User profiles are not mounting correctly. Fix the auto.master entry.",
    task: "Map the server path '/profiles/user' to the client mount point correctly.",
    initialCode: `/home/users  /etc/auto.users --ghost
# Fix the entry below
/perfils/usuari  -fstype=nfs,rw  server:/export/perfils`,
    solution: "/home/usuari",
    hints: ["Autofs maps the local mount point to the remote share."]
  }
];
