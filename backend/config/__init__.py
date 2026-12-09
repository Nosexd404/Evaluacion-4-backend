# Esta línea hace que Django lo use como si fuera "mysqlclient"
import pymysql

pymysql.install_as_MySQLdb()
