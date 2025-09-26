package com.handsome.common

import org.slf4j.{Logger, LoggerFactory}

trait GameLogger {
    protected val log: Logger = LoggerFactory.getLogger(this.getClass)
}
