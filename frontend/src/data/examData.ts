export interface Question {
  id: number;
  type: "multiple-choice" | "true-false" | "multiple-answer" | "drag-drop";
  question: string;
  options: string[];
  correctAnswer: string | string[];
  explanation: string;
  domain: string;
}

export interface ExamSection {
  title: string;
  description: string;
  questions: Question[];
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  duration: number;
  totalQuestions: number;
  passingScore: number;
  sections: ExamSection[];
}

export const exams: Exam[] = [
  {
    id: "ceh-practical",
    title: "Certified Ethical Hacker (CEH) - Practical",
    description:
      "Assess your knowledge of ethical hacking methodologies, tools, and techniques including reconnaissance, scanning, enumeration, and exploitation.",
    duration: 3600,
    totalQuestions: 25,
    passingScore: 70,
    sections: [
      {
        title: "Reconnaissance & Footprinting",
        description: "Passive and active information gathering techniques",
        questions: [
          {
            id: 1,
            type: "multiple-choice",
            question:
              "Which Nmap scan type sends a SYN packet and waits for a SYN/ACK response without completing the TCP handshake?",
            options: [
              "TCP Connect Scan (-sT)",
              "SYN Stealth Scan (-sS)",
              "Ping Sweep (-sn)",
              "UDP Scan (-sU)",
            ],
            correctAnswer: "SYN Stealth Scan (-sS)",
            explanation:
              "SYN stealth scan (-sS) sends SYN packets and analyzes responses without completing the full TCP handshake, making it less detectable.",
            domain: "Reconnaissance",
          },
          {
            id: 2,
            type: "multiple-choice",
            question:
              "Which DNS record type is commonly targeted in a DNS zone transfer attack?",
            options: ["A Record", "MX Record", "SOA Record", "AXFR Record"],
            correctAnswer: "AXFR Record",
            explanation:
              "AXFR (Authoritative Transfer) is used for DNS zone transfers. Misconfigured DNS servers allowing AXFR to any host leak internal network topology.",
            domain: "Reconnaissance",
          },
          {
            id: 3,
            type: "true-false",
            question:
              "The Harvester is a tool used for passive reconnaissance to gather emails, subdomains, and IPs from public sources.",
            options: ["True", "False"],
            correctAnswer: "True",
            explanation:
              "The Harvester is a popular OSINT tool that gathers emails, subdomains, IPs, and URLs from public search engines and databases.",
            domain: "Reconnaissance",
          },
          {
            id: 4,
            type: "multiple-choice",
            question:
              "What is the primary purpose of using Google dorks in the reconnaissance phase?",
            options: [
              "To bypass WAF rules",
              "To find sensitive information indexed by search engines",
              "To perform SQL injection attacks",
              "To crack password hashes",
            ],
            correctAnswer:
              "To find sensitive information indexed by search engines",
            explanation:
              "Google dorking uses advanced search operators to uncover sensitive information, exposed files, and vulnerabilities indexed by search engines.",
            domain: "Reconnaissance",
          },
          {
            id: 5,
            type: "multiple-answer",
            question:
              "Which of the following are passive reconnaissance techniques? (Select all that apply)",
            options: [
              "WHOIS Lookup",
              "Port Scanning",
              "DNS Enumeration",
              "Social Engineering",
            ],
            correctAnswer: ["WHOIS Lookup", "DNS Enumeration"],
            explanation:
              "Passive recon does not directly interact with the target. WHOIS lookups and DNS enumeration from public sources are passive; port scanning and social engineering are active.",
            domain: "Reconnaissance",
          },
        ],
      },
      {
        title: "Scanning & Enumeration",
        description: "Network scanning, port detection, and service enumeration",
        questions: [
          {
            id: 6,
            type: "multiple-choice",
            question:
              "In Nmap, what flag is used to detect the operating system of a target?",
            options: ["-sV", "-O", "-A", "-T4"],
            correctAnswer: "-O",
            explanation:
              "The -O flag enables OS detection in Nmap, which analyzes packet responses to fingerprint the operating system.",
            domain: "Scanning",
          },
          {
            id: 7,
            type: "multiple-choice",
            question:
              "Which tool is specifically designed for SMB enumeration on Windows systems?",
            options: ["Nikto", "Enum4linux", "Dirb", "Sqlmap"],
            correctAnswer: "Enum4linux",
            explanation:
              "Enum4linux is a tool for enumerating SMB shares, users, groups, and other information from Windows systems.",
            domain: "Enumeration",
          },
          {
            id: 8,
            type: "true-false",
            question:
              "A half-open scan (SYN scan) completes the full TCP three-way handshake.",
            options: ["True", "False"],
            correctAnswer: "False",
            explanation:
              "A half-open SYN scan sends SYN, receives SYN/ACK, then sends RST instead of completing the handshake with ACK.",
            domain: "Scanning",
          },
          {
            id: 9,
            type: "multiple-choice",
            question:
              "Which port is commonly associated with SNMP and targeted during enumeration?",
            options: ["143", "161", "443", "3306"],
            correctAnswer: "161",
            explanation:
              "SNMP uses UDP port 161. It is frequently targeted because misconfigured SNMP can leak extensive system information via default community strings.",
            domain: "Enumeration",
          },
          {
            id: 10,
            type: "multiple-answer",
            question:
              "Which of the following are common enumeration targets? (Select all that apply)",
            options: [
              "NetBIOS shares",
              "SNMP community strings",
              "Firewall rules",
              "LDAP directories",
            ],
            correctAnswer: [
              "NetBIOS shares",
              "SNMP community strings",
              "LDAP directories",
            ],
            explanation:
              "NetBIOS shares, SNMP strings, and LDAP directories are all common enumeration targets. Firewall rules are typically discovered through scanning, not enumeration.",
            domain: "Enumeration",
          },
        ],
      },
      {
        title: "Exploitation & Post-Exploitation",
        description: "Vulnerability exploitation and maintaining access",
        questions: [
          {
            id: 11,
            type: "multiple-choice",
            question:
              "What is a reverse shell in the context of exploitation?",
            options: [
              "The target connects back to the attacker's machine",
              "The attacker connects directly to the target",
              "A shell that only works on reversed TCP ports",
              "A shell that reverses byte order for exploitation",
            ],
            correctAnswer:
              "The target connects back to the attacker's machine",
            explanation:
              "A reverse shell has the target machine initiate a connection back to the attacker, commonly used to bypass firewalls that block inbound connections.",
            domain: "Exploitation",
          },
          {
            id: 12,
            type: "multiple-choice",
            question:
              "Which Metasploit module is used to create a payload for Windows systems?",
            options: [
              "exploit/multi/handler",
              "payload/windows/meterpreter/reverse_tcp",
              "auxiliary/scanner/portscan/tcp",
              "post/windows/gather/enum_logged_on_users",
            ],
            correctAnswer: "payload/windows/meterpreter/reverse_tcp",
            explanation:
              "payload/windows/meterpreter/reverse_tcp is a staged payload for Windows that provides Meterpreter access over a reverse TCP connection.",
            domain: "Exploitation",
          },
          {
            id: 13,
            type: "true-false",
            question:
              "Privilege escalation can be performed using tools like JuicyPotato or PrintNightmare on Windows systems.",
            options: ["True", "False"],
            correctAnswer: "True",
            explanation:
              "Tools like JuicyPotato and exploits like PrintNightmare are used for Windows privilege escalation to gain SYSTEM-level access.",
            domain: "Post-Exploitation",
          },
          {
            id: 14,
            type: "multiple-choice",
            question:
              "What is the purpose of the 'Pivoting' technique in post-exploitation?",
            options: [
              "To rotate encryption keys",
              "To use a compromised host to attack other network segments",
              "To bypass antivirus by changing payload signatures",
              "To rotate through multiple proxies",
            ],
            correctAnswer:
              "To use a compromised host to attack other network segments",
            explanation:
              "Pivoting uses a compromised host as a foothold to route traffic and attack otherwise unreachable network segments.",
            domain: "Post-Exploitation",
          },
          {
            id: 15,
            type: "multiple-choice",
            question:
              "Which of the following is a common technique to maintain persistence on a compromised Linux system?",
            options: [
              "Installing a rootkit via insmod",
              "Creating a scheduled task at 0 0 * * *",
              "Adding SSH authorized_keys entry",
              "All of the above",
            ],
            correctAnswer: "All of the above",
            explanation:
              "Rootkits, cron jobs, and SSH key backdoors are all common Linux persistence mechanisms.",
            domain: "Post-Exploitation",
          },
        ],
      },
      {
        title: "Web Application Security",
        description: "OWASP Top 10 and web app exploitation techniques",
        questions: [
          {
            id: 16,
            type: "multiple-choice",
            question:
              "What does SQL injection primarily target within a web application?",
            options: [
              "The web server configuration",
              "The database layer",
              "The client-side JavaScript",
              "The network firewall",
            ],
            correctAnswer: "The database layer",
            explanation:
              "SQL injection targets the database layer by injecting malicious SQL queries through input fields, potentially exposing or modifying data.",
            domain: "Web Security",
          },
          {
            id: 17,
            type: "multiple-choice",
            question:
              "Which HTTP method is typically used in Cross-Site Request Forgery (CSRF) attacks?",
            options: ["GET", "POST", "PUT", "DELETE"],
            correctAnswer: "GET",
            explanation:
              "GET requests are commonly used in CSRF attacks because they can be embedded in <img> tags, iframes, or links, making them easy to trigger without user interaction.",
            domain: "Web Security",
          },
          {
            id: 18,
            type: "true-false",
            question:
              "Content Security Policy (CSP) headers can help mitigate XSS attacks.",
            options: ["True", "False"],
            correctAnswer: "True",
            explanation:
              "CSP is a browser security mechanism that restricts which resources can be loaded, significantly reducing the impact of XSS attacks.",
            domain: "Web Security",
          },
          {
            id: 19,
            type: "multiple-choice",
            question:
              "What is the primary difference between Stored XSS and Reflected XSS?",
            options: [
              "Stored XSS uses HTTPS; Reflected uses HTTP",
              "Stored XSS is permanently stored on the server; Reflected XSS is in the request response",
              "Reflected XSS is more dangerous than Stored XSS",
              "There is no difference; they are the same",
            ],
            correctAnswer:
              "Stored XSS is permanently stored on the server; Reflected XSS is in the request response",
            explanation:
              "Stored XSS persists on the server (e.g., in a database) and affects all visitors; Reflected XSS is part of the request and only affects the targeted user.",
            domain: "Web Security",
          },
          {
            id: 20,
            type: "multiple-answer",
            question:
              "Which of the following are OWASP Top 10 categories? (Select all that apply)",
            options: [
              "Broken Access Control",
              "Cryptographic Failures",
              "TCP SYN Flood",
              "Injection",
            ],
            correctAnswer: [
              "Broken Access Control",
              "Cryptographic Failures",
              "Injection",
            ],
            explanation:
              "Broken Access Control, Cryptographic Failures, and Injection are all OWASP Top 10 categories. TCP SYN Flood is a network-level DoS attack, not an OWASP Top 10 category.",
            domain: "Web Security",
          },
        ],
      },
      {
        title: "Cryptography & Network Security",
        description: "Encryption algorithms, PKI, and secure communications",
        questions: [
          {
            id: 21,
            type: "multiple-choice",
            question:
              "Which encryption algorithm is considered symmetric and uses a 256-bit key?",
            options: ["RSA", "AES-256", "SHA-256", "Diffie-Hellman"],
            correctAnswer: "AES-256",
            explanation:
              "AES-256 is a symmetric encryption algorithm using a 256-bit key. RSA is asymmetric, SHA-256 is hashing, and Diffie-Hellman is key exchange.",
            domain: "Cryptography",
          },
          {
            id: 22,
            type: "multiple-choice",
            question:
              "What is the main purpose of a digital certificate in PKI?",
            options: [
              "To encrypt all network traffic",
              "To bind a public key to an identity",
              "To store encrypted passwords",
              "To prevent DDoS attacks",
            ],
            correctAnswer: "To bind a public key to an identity",
            explanation:
              "Digital certificates bind a public key to an entity's identity, verified by a Certificate Authority (CA), ensuring that the public key belongs to the claimed owner.",
            domain: "Cryptography",
          },
          {
            id: 23,
            type: "true-false",
            question:
              "WPA3 is more secure than WPA2 because it uses SAE (Simultaneous Authentication of Equals) handshake.",
            options: ["True", "False"],
            correctAnswer: "True",
            explanation:
              "WPA3 replaces WPA2's vulnerable 4-way handshake with SAE (Dragonfly handshake), providing forward secrecy and protection against offline dictionary attacks.",
            domain: "Network Security",
          },
          {
            id: 24,
            type: "multiple-choice",
            question:
              "Which network protocol provides encrypted remote shell access?",
            options: ["Telnet", "SSH", "FTP", "SNMP"],
            correctAnswer: "SSH",
            explanation:
              "SSH (Secure Shell) provides encrypted remote access and command execution. Telnet, FTP, and SNMP transmit data in plaintext by default.",
            domain: "Network Security",
          },
          {
            id: 25,
            type: "multiple-choice",
            question:
              "What is a Man-in-the-Middle (MITM) attack in network security?",
            options: [
              "An attacker physically positions between two network devices",
              "An attacker intercepts and potentially alters communications between two parties",
              "An attacker floods the network with mid-sized packets",
              "An attacker installs malware on a middle server",
            ],
            correctAnswer:
              "An attacker intercepts and potentially alters communications between two parties",
            explanation:
              "MITM attacks involve an attacker secretly relaying and potentially altering communications between two parties who believe they are directly communicating.",
            domain: "Network Security",
          },
        ],
      },
    ],
  },
];
